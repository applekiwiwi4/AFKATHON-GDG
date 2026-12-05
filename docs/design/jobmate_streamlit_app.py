"""
app.py - JobMate Streamlit 웹 화면
실행: streamlit run app.py
"""

import sys
import uuid
from datetime import date
from pathlib import Path

import pandas as pd
import streamlit as st

sys.path.insert(0, str(Path(__file__).parent / "src"))   # src 폴더를 import 경로에 추가

from jobmate.config import CHROMA_DIR, RESUME_PATH, env, llm_status, read_text  # noqa: E402
from jobmate.coach import deadline_table, job_post_text, to_apply             # noqa: E402
from jobmate.graph_rag import SkillGraph, load_jobs                          # noqa: E402
from jobmate.resume import SUPPORTED, ResumeReadError, read_resume_file, skills_from_resume  # noqa: E402
from jobmate.userdata import (APPLIED, STATUSES, clear_application, load_applications,  # noqa: E402
                              load_user_jobs, remove_user_job, save_application, status_counts)

st.set_page_config(page_title="JobMate", page_icon=":material/work:", layout="wide")

LLM_OK, LLM_MSG = llm_status()
SAMPLE_RESUME = read_text(RESUME_PATH)


def ensure_index():
    """벡터DB 가 없으면 처음 한 번 만든다 (챗봇 첫 질문 때)."""
    if not CHROMA_DIR.exists():
        from jobmate.rag import build_index
        with st.spinner("벡터DB 를 처음 만드는 중입니다 (1회, 1~2분)..."):
            build_index()


def need_llm() -> bool:
    """LLM 키가 없으면 안내를 보여 주고 False."""
    if not LLM_OK:
        st.warning(LLM_MSG)
    return LLM_OK


def run_llm(fn, *args):
    """LLM 호출을 감싸 오류(한도 초과 등)를 화면에 보여 준다."""
    try:
        return fn(*args)
    except Exception as e:  # noqa: BLE001
        msg = str(e)
        if "RESOURCE_EXHAUSTED" in msg or "429" in msg:
            st.error("무료 사용 한도를 다 썼습니다. 잠시 후(일일 한도면 다음 날) 다시 시도하거나, "
                     ".env 에서 LLM_PROVIDER=groq 로 바꾸고 GROQ_API_KEY 를 넣어 주세요.")
        elif "503" in msg or "UNAVAILABLE" in msg:
            st.error("모델 서버가 혼잡합니다. 잠시 후 다시 시도해 주세요.")
        else:
            st.error(f"LLM 호출 실패: {type(e).__name__}: {msg[:300]}")
        return None


def badges(items: list[str], color: str = "blue") -> str:
    return " ".join(f":{color}-badge[{s}]" for s in items) if items else "-"


def d_label(d) -> str:
    return "-" if d is None else ("마감" if d < 0 else f"D-{d}")


# ---------------------------------------------------------------------------
# 상태 초기화 (한 곳에서)
# ---------------------------------------------------------------------------
defaults = {"thread": str(uuid.uuid4()), "history": [], "resume_text": SAMPLE_RESUME, "resume_file": None,
            "questions": [], "feedback": {}, "review": None, "analysis": None, "tracker_v": 0, "tracker_rows": []}
for key, value in defaults.items():
    st.session_state.setdefault(key, value)


def reset_resume():
    st.session_state.resume_text = SAMPLE_RESUME
    st.session_state.resume_file = None


def save_tracker():
    """지원 현황 표에서 바뀐 칸(edited_rows)만 저장한다. 화면을 그리기 전에 실행되므로 저장 결과가 바로 보인다."""
    editor = st.session_state.get(f"tracker_editor_{st.session_state.tracker_v}", {})
    base = st.session_state.tracker_rows
    apps = load_applications()
    changed = 0
    for idx, change in editor.get("edited_rows", {}).items():
        row = {**base[int(idx)], **change}
        jid, status = row["job_id"], row.get("상태")
        applied = row.get("지원일")
        applied = "" if applied is None or pd.isna(applied) else str(applied)[:10]
        memo = row.get("메모") or ""
        if not status:
            if jid in apps:
                clear_application(jid)
                changed += 1
        else:
            save_application(jid, status, applied, memo)
            changed += 1
    st.session_state.tracker_v += 1            # 새 편집기로 바꿔 저장된 값을 다시 읽어 온다
    st.session_state.tracker_msg = f"{changed}건 저장했습니다." if changed else "바뀐 내용이 없습니다."


# ---------------------------------------------------------------------------
# 사이드바 : 내 이력 (파일 업로드 또는 직접 입력, 모든 탭에 반영)
# ---------------------------------------------------------------------------
with st.sidebar:
    st.header(":material/work: JobMate")
    st.caption("채용공고 분석 · 역량 매칭 · 지원 관리 · 자소서 · 면접 준비")
    if LLM_OK:
        st.success(f"{LLM_MSG} · 임베딩: {env('EMBEDDING_PROVIDER', 'local')}", icon=":material/check_circle:")
    else:
        st.error(LLM_MSG, icon=":material/key_off:")
        st.caption("LLM 없이도 대시보드·역량 분석·지원 현황 탭은 동작합니다.")

    st.subheader("내 이력")
    upload = st.file_uploader("이력서 파일 올리기", type=[e.lstrip(".") for e in SUPPORTED],
                              help="PDF, Word(.docx), 텍스트, 마크다운 이력서를 읽어 아래 칸에 채웁니다.")
    if upload is not None and upload.file_id != st.session_state.resume_file:
        try:
            st.session_state.resume_text = read_resume_file(upload.name, upload.getvalue())
            st.session_state.resume_file = upload.file_id
            st.toast(f"{upload.name} 을(를) 읽었습니다.", icon=":material/description:")
        except ResumeReadError as e:
            st.error(str(e))
    st.text_area("이력 내용", key="resume_text", height=320,
                 help="'## 보유 기술', '## 자격증' 아래 - 항목에서 스킬을 읽습니다. "
                      "섹션이 없으면 본문에서 스킬 이름을 찾습니다.")
    RESUME = st.session_state.resume_text
    SKILLS = skills_from_resume(RESUME)
    st.markdown("**찾은 스킬** " + badges(SKILLS))
    st.button("샘플 이력으로 되돌리기", on_click=reset_resume, icon=":material/restart_alt:")

JOBS = load_jobs()
COMPANIES = {f"{j['company']} - {j['title']}": j for j in JOBS}
APPS = load_applications()
SG = SkillGraph(JOBS)
MATCHES = SG.match(SKILLS)
SCHEDULE = deadline_table(SKILLS, apps=APPS)

st.title("JobMate - 취업 준비 AI 에이전트")
tabs = st.tabs([":material/dashboard: 대시보드", ":material/chat: AI 상담", ":material/insights: 역량 분석",
                ":material/checklist: 지원 현황", ":material/record_voice_over: 면접 준비",
                ":material/edit_note: 자소서 첨삭", ":material/add_box: 새 공고 분석"])

# ---------------------------------------------------------------------------
# 1) 대시보드 (LLM 없음)
# ---------------------------------------------------------------------------
with tabs[0]:
    open_rows = [r for r in SCHEDULE if r["status"] != "마감"]
    counts = status_counts(APPS)
    best = MATCHES[0] if MATCHES else None
    with st.container(horizontal=True):
        st.metric("지원 가능 공고", f"{len(open_rows)}건", border=True)
        st.metric("최고 적합도", f"{best['score']}점" if best else "-", border=True,
                  help=best["company"] if best else None)
        st.metric("7일 내 마감", f"{sum(r['status'] == '임박' for r in SCHEDULE)}건", border=True)
        st.metric("진행 중인 지원", f"{sum(counts[s] for s in APPLIED)}건", border=True)
        st.metric("내 보유 스킬", f"{len(SKILLS)}개", border=True)

    st.subheader("마감 일정과 적합도")
    df = pd.DataFrame(SCHEDULE)
    df["D-day"] = df["d_day"].map(d_label)
    df["부족 필수 스킬"] = df["missing_required"].map(lambda x: ", ".join(x) or "없음")
    df["회사"] = df.apply(lambda r: f"{r['company']} (내 공고)" if r["mine"] else r["company"], axis=1)
    st.dataframe(
        df[["status", "D-day", "회사", "title", "location", "deadline", "score", "app_status", "부족 필수 스킬"]],
        column_config={
            "status": "상태", "title": "직무", "location": "근무지", "deadline": "마감일", "app_status": "지원 상태",
            "score": st.column_config.ProgressColumn("적합도", min_value=0, max_value=100, format="%d점"),
        },
        hide_index=True, width="stretch", alt="공고별 마감일, 적합도, 지원 상태 표")

    st.subheader("이번 주 추천 순서")
    st.caption("아직 지원하지 않은 공고 중 적합도가 높고 마감이 가까운 순서입니다. 지원 상태는 '지원 현황' 탭에서 바꿉니다.")
    for i, r in enumerate(to_apply(SCHEDULE)[:3], 1):
        gap = ", ".join(r["missing_required"]) or "없음 → 바로 지원 가능"
        with st.container(border=True):
            st.markdown(f"**{i}. {r['company']}** {r['title']} · {d_label(r['d_day'])} · 적합도 **{r['score']}점**  \n"
                        f"부족 필수 스킬: {gap}")

# ---------------------------------------------------------------------------
# 2) AI 상담 (LangGraph 에이전트)
# ---------------------------------------------------------------------------
EXAMPLES = ["Docker 를 우대하는 회사는 어디야?", "내 스킬로 지원하기 좋은 공고 추천하고 학습 계획 짜 줘",
            "넥스트로보틱스 지원동기 초안 써 줘", "데이터브릿지 면접 예상 질문 뽑아 줘",
            "이번 주에 어디부터 지원해야 할까?"]

with tabs[1]:
    st.caption("질문 의도에 따라 공고 검색 · 역량 분석 · 지원동기 · 면접 질문 · 첨삭 · 일정 경로를 자동으로 고릅니다.")
    cols = st.columns(len(EXAMPLES))
    clicked = next((q for c, q in zip(cols, EXAMPLES) if c.button(q, width="stretch")), None)
    box = st.container()          # 대화 내용은 입력창 위에 쌓이도록 먼저 자리를 잡는다
    for role, text in st.session_state.history:
        box.chat_message(role).markdown(text)
    question = st.chat_input("무엇이든 물어보세요") or clicked
    if question and need_llm():
        from jobmate.agent import ask
        ensure_index()
        box.chat_message("user").markdown(question)
        with box.chat_message("assistant"), st.spinner("생각하는 중..."):
            out = run_llm(ask, question, st.session_state.thread, RESUME)
            if out:
                from jobmate.fallback import last_used
                model = f" · 모델: {last_used['model']}" if last_used["model"] else ""
                reply = f"{out['answer']}\n\n`경로: {out['route']}{model}`"
                st.markdown(reply)
                st.session_state.history += [("user", question), ("assistant", reply)]
    if st.session_state.history:
        with st.container(horizontal=True):
            log = "\n\n".join(f"## {'나' if r == 'user' else 'JobMate'}\n\n{t}" for r, t in st.session_state.history)
            st.download_button("대화 내용 저장 (.md)", log, file_name=f"jobmate_chat_{date.today()}.md",
                               mime="text/markdown", icon=":material/download:")
            if st.button("대화 초기화", icon=":material/delete_sweep:"):
                st.session_state.thread = str(uuid.uuid4())
                st.session_state.history = []
                st.rerun()

# ---------------------------------------------------------------------------
# 3) 역량 분석 (스킬 그래프, LLM 없음)
# ---------------------------------------------------------------------------
with tabs[2]:
    st.markdown("**내 스킬** " + badges(SKILLS))
    left, right = st.columns([3, 2])
    with left:
        st.subheader("공고별 적합도")
        mdf = pd.DataFrame(MATCHES)
        for col in ["matched", "missing_required", "missing_preferred"]:
            mdf[col] = mdf[col].map(lambda x: ", ".join(x) or "-")
        st.dataframe(mdf[["company", "title", "score", "matched", "missing_required", "missing_preferred"]],
                     column_config={
                         "company": "회사", "title": "직무", "matched": "보유", "missing_required": "부족(필수)",
                         "missing_preferred": "부족(우대)",
                         "score": st.column_config.ProgressColumn("적합도", min_value=0, max_value=100,
                                                                  format="%d점")},
                     hide_index=True, width="stretch", alt="공고별 적합도와 보유·부족 스킬 표")
        st.caption("적합도 = 필수 스킬 충족률 × 80% + 우대 스킬 충족률 × 20%")
    with right:
        st.subheader("우선 학습 추천 스킬")
        top = SG.top_missing(SKILLS, 7)
        if top:
            st.bar_chart(pd.DataFrame(top, columns=["skill", "공고 수"]).set_index("skill"), horizontal=True,
                         alt="여러 공고에서 공통으로 부족한 스킬과 해당 공고 수")
            st.caption("여러 공고에서 공통으로 요구하지만 내가 없는 스킬 → 배우면 지원 폭이 넓어집니다.")

    st.subheader("스킬로 공고 찾기")
    all_skills = sorted({s for j in JOBS for s in j["required_skills"] + j["preferred_skills"]})
    pick = st.selectbox("스킬 선택", all_skills, index=all_skills.index("Docker") if "Docker" in all_skills else 0)
    for line in SG.jobs_needing(pick):
        st.markdown(f"- {line}")

# ---------------------------------------------------------------------------
# 4) 지원 현황 트래커 (LLM 없음)
# ---------------------------------------------------------------------------
with tabs[3]:
    counts = status_counts(APPS)
    with st.container(horizontal=True):
        for s in ["관심", "지원 완료", "서류 합격", "면접", "최종 합격"]:
            st.metric(s, f"{counts[s]}건", border=True)
    st.caption("상태·지원일·메모를 바꾼 뒤 저장을 누르세요. 지원 완료한 공고는 '이번 주 추천 순서'에서 빠집니다.")
    rows = [{"job_id": r["job_id"], "회사": r["company"], "직무": r["title"], "마감": d_label(r["d_day"]),
             "적합도": r["score"], "상태": APPS.get(r["job_id"], {}).get("status"),
             "지원일": pd.to_datetime(APPS.get(r["job_id"], {}).get("applied_date") or None),
             "메모": APPS.get(r["job_id"], {}).get("memo", "")} for r in SCHEDULE]
    st.session_state.tracker_rows = rows
    with st.form("tracker"):
        st.data_editor(
            pd.DataFrame(rows), hide_index=True, width="stretch", key=f"tracker_editor_{st.session_state.tracker_v}",
            disabled=["job_id", "회사", "직무", "마감", "적합도"], column_order=["회사", "직무", "마감", "적합도",
                                                                       "상태", "지원일", "메모"],
            column_config={
                "적합도": st.column_config.ProgressColumn(min_value=0, max_value=100, format="%d점"),
                "상태": st.column_config.SelectboxColumn(options=STATUSES, help="비우면 기록을 지웁니다"),
                "지원일": st.column_config.DateColumn(format="YYYY-MM-DD"),
                "메모": st.column_config.TextColumn(width="large"),
            }, alt="공고별 지원 상태를 편집하는 표")
        st.form_submit_button("저장", type="primary", icon=":material/save:", on_click=save_tracker)
    if st.session_state.get("tracker_msg"):
        st.toast(st.session_state.pop("tracker_msg"), icon=":material/save:")

# ---------------------------------------------------------------------------
# 5) 면접 준비 : 예상 질문 → 모의 답변 → 피드백
# ---------------------------------------------------------------------------
with tabs[4]:
    label = st.selectbox("지원할 공고", list(COMPANIES), key="iv_job")
    job = COMPANIES[label]
    n = st.slider("질문 개수", 3, 10, 6)
    if st.button("면접 예상 질문 만들기", type="primary") and need_llm():
        from jobmate.coach import interview_questions
        with st.spinner("면접관 관점에서 질문을 뽑는 중..."):
            qs = run_llm(interview_questions, job_post_text(job["job_id"]), RESUME, n)
        if qs:
            st.session_state.questions = [{**q, "job_id": job["job_id"], "job": label} for q in qs]
            st.session_state.feedback = {}

    for i, q in enumerate(st.session_state.questions):
        with st.expander(f"Q{i+1}. [{q['category']}] {q['question']}", expanded=(i == 0)):
            st.markdown(f"**확인하려는 역량:** {q['intent']}  \n**답변 방향:** {q['tip']}")
            ans = st.text_area("내 답변 (모의 면접)", key=f"ans_{i}", height=120,
                               placeholder="실제 면접처럼 1분 분량으로 답해 보세요.")
            if st.button("피드백 받기", key=f"fb_{i}") and ans.strip() and need_llm():
                from jobmate.coach import answer_feedback
                with st.spinner("채점 중..."):
                    fb = run_llm(answer_feedback, q["question"], ans, job_post_text(q["job_id"]))
                if fb:
                    st.session_state.feedback[i] = {**fb, "answer": ans}
            fb = st.session_state.feedback.get(i)
            if fb:
                st.metric("점수", f"{fb['score']}점")
                a, b = st.columns(2)
                a.markdown("**:material/thumb_up: 잘한 점**\n" + "\n".join(f"- {x}" for x in fb["strengths"]))
                b.markdown("**:material/build: 고칠 점**\n" + "\n".join(f"- {x}" for x in fb["improvements"]))
                st.info(fb["star_check"], title="STAR 점검")
                st.success(fb["better_answer"], title="개선 예시")

    if st.session_state.questions:
        lines = [f"# 면접 준비 노트 - {st.session_state.questions[0]['job']}", f"작성일: {date.today()}", ""]
        for i, q in enumerate(st.session_state.questions):
            lines += [f"## Q{i+1}. [{q['category']}] {q['question']}", f"- 확인하려는 역량: {q['intent']}",
                      f"- 답변 방향: {q['tip']}"]
            fb = st.session_state.feedback.get(i)
            if fb:
                lines += ["", f"**내 답변**: {fb['answer']}", f"**점수**: {fb['score']}점",
                          f"**고칠 점**: " + " / ".join(fb["improvements"]), f"**개선 예시**: {fb['better_answer']}"]
            lines.append("")
        st.download_button("면접 준비 노트 저장 (.md)", "\n".join(lines), file_name=f"interview_{date.today()}.md",
                           mime="text/markdown", icon=":material/download:")

# ---------------------------------------------------------------------------
# 6) 자소서 첨삭
# ---------------------------------------------------------------------------
with tabs[5]:
    label = st.selectbox("기준 공고", ["(지정 안 함)"] + list(COMPANIES), key="rv_job")
    text = st.text_area("첨삭할 자기소개서 / 지원동기", height=250,
                        placeholder="예) 저는 열정적으로 AI를 공부해 왔으며 귀사에서 최선을 다하고 싶습니다...")
    if st.button("첨삭하기", type="primary") and text.strip() and need_llm():
        from jobmate.coach import review_document
        post = job_post_text(COMPANIES[label]["job_id"]) if label in COMPANIES else ""
        with st.spinner("첨삭 중..."):
            result = run_llm(review_document, text, post)
        if result:
            st.session_state.review = {"job": label, "text": text, "result": result}
    if st.session_state.review:
        rv = st.session_state.review
        st.markdown(rv["result"])
        st.download_button("첨삭 결과 저장 (.md)",
                           f"# 자소서 첨삭 - {rv['job']}\n\n## 원문\n\n{rv['text']}\n\n{rv['result']}",
                           file_name=f"review_{date.today()}.md", mime="text/markdown", icon=":material/download:")

# ---------------------------------------------------------------------------
# 7) 새 공고 분석 (구조화 추출 + 적합도 → 내 공고 목록에 저장)
# ---------------------------------------------------------------------------
with tabs[6]:
    post = st.text_area("채용공고 원문을 붙여 넣으세요", height=250, key="new_post")
    if st.button("분석하기", type="primary") and post.strip() and need_llm():
        from jobmate.chains import make_extract_chain, make_summary_chain
        with st.spinner("분석 중..."):
            info = run_llm(lambda: make_extract_chain().invoke({"post": post}).model_dump())
            summary = run_llm(lambda: make_summary_chain().invoke({"post": post})) if info else None
        if info and summary:
            st.session_state.analysis = {"post": post, "info": info, "summary": summary}

    if st.session_state.analysis:
        from jobmate.chains import match_score
        an = st.session_state.analysis
        m = match_score(SKILLS, an["info"])
        a, b = st.columns([2, 1])
        a.markdown(an["summary"])
        with b:
            st.metric("내 적합도", f"{m['score']}점", border=True)
            st.markdown("**부족(필수)** " + badges(m["missing_required"], "red"))
            st.markdown("**부족(우대)** " + badges(m["missing_preferred"], "orange"))
            if st.button("내 공고 목록에 저장", type="primary", icon=":material/bookmark_add:"):
                from jobmate.rag import upsert_post
                from jobmate.userdata import add_user_job
                with st.spinner("저장하고 검색 DB 에 넣는 중..."):
                    saved = add_user_job(an["post"], an["info"])
                    upsert_post(saved["job_id"])
                st.session_state.analysis = None
                st.toast(f"{saved['company']} 공고를 저장했습니다. 모든 탭에서 쓸 수 있습니다.",
                         icon=":material/bookmark_added:")
                st.rerun()
        with st.expander("추출한 구조화 정보"):
            st.json(an["info"])

    mine = load_user_jobs()
    if mine:
        st.subheader(f"내가 추가한 공고 {len(mine)}건")
        for j in mine:
            with st.container(border=True, horizontal=True, vertical_alignment="center"):
                st.markdown(f"**{j['company']}** {j['title']} · 마감 {j['deadline'] or '상시'}  \n"
                            + badges(j["required_skills"], "gray"), width="stretch")
                if st.button("삭제", key=f"del_{j['job_id']}", icon=":material/delete:"):
                    from jobmate.rag import remove_post
                    remove_user_job(j["job_id"])
                    clear_application(j["job_id"])
                    remove_post(j["job_id"])
                    st.rerun()
