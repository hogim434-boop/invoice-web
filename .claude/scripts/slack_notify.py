#!/usr/bin/env python3
"""
Claude Code Hook → Slack 모바일 알림 스크립트

사용법:
  echo '<hook JSON>' | python3 slack_notify.py permission
  echo '<hook JSON>' | python3 slack_notify.py complete

환경 변수:
  CLAUDE_SLACK_WEBHOOK_URL - Slack Incoming Webhook URL (필수)
"""

import sys
import json
import os
import urllib.request
import urllib.error
from datetime import datetime


def load_dotenv(env_path: str) -> None:
    """외부 패키지 없이 .env 파일을 읽어 환경 변수로 등록합니다."""
    if not os.path.exists(env_path):
        return
    with open(env_path) as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith('#') or '=' not in line:
                continue
            key, _, value = line.partition('=')
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            # 이미 설정된 환경 변수는 덮어쓰지 않음 (유연성 유지)
            os.environ.setdefault(key, value)


def get_project_name(cwd: str) -> str:
    """경로에서 프로젝트 이름만 추출합니다."""
    return os.path.basename(cwd) if cwd and cwd != "Unknown" else "Unknown"


def build_permission_payload(project_name: str, timestamp: str) -> dict:
    """권한 요청 알림 메시지 (Slack Block Kit 형식)"""
    return {
        "text": f"🔐 Claude Code 권한 요청 - {project_name}",
        "blocks": [
            {
                "type": "header",
                "text": {
                    "type": "plain_text",
                    "text": "🔐 Claude Code 권한 요청",
                    "emoji": True,
                },
            },
            {
                "type": "section",
                "fields": [
                    {
                        "type": "mrkdwn",
                        "text": f"*프로젝트:*\n`{project_name}`",
                    },
                    {
                        "type": "mrkdwn",
                        "text": f"*시간:*\n{timestamp}",
                    },
                ],
            },
            {
                "type": "section",
                "text": {
                    "type": "mrkdwn",
                    "text": "⚠️ Claude Code가 작업을 계속하려면 *권한 승인*이 필요합니다.\n터미널을 확인해주세요!",
                },
            },
            {"type": "divider"},
        ],
    }


def build_complete_payload(project_name: str, timestamp: str) -> dict:
    """작업 완료 알림 메시지 (Slack Block Kit 형식)"""
    return {
        "text": f"✅ Claude Code 작업 완료 - {project_name}",
        "blocks": [
            {
                "type": "header",
                "text": {
                    "type": "plain_text",
                    "text": "✅ Claude Code 작업 완료",
                    "emoji": True,
                },
            },
            {
                "type": "section",
                "fields": [
                    {
                        "type": "mrkdwn",
                        "text": f"*프로젝트:*\n`{project_name}`",
                    },
                    {
                        "type": "mrkdwn",
                        "text": f"*시간:*\n{timestamp}",
                    },
                ],
            },
            {
                "type": "section",
                "text": {
                    "type": "mrkdwn",
                    "text": "작업이 완료되었습니다. 결과를 확인해주세요! 💪",
                },
            },
            {"type": "divider"},
        ],
    }


def send_slack_message(webhook_url: str, payload: dict) -> None:
    """Slack Webhook으로 메시지를 전송합니다."""
    # URL에 줄바꿈/공백이 포함된 경우 제거 (잘못된 설정 방어)
    webhook_url = webhook_url.strip()

    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        webhook_url,
        data=data,
        headers={"Content-Type": "application/json"},
    )
    urllib.request.urlopen(req, timeout=8)


def main() -> None:
    # .claude/.env 파일 자동 로드 (재시작 후에도 웹훅 URL 유지)
    script_dir = os.path.dirname(os.path.abspath(__file__))
    env_file = os.path.normpath(os.path.join(script_dir, '..', '.env'))
    load_dotenv(env_file)

    # 알림 타입 확인 (permission 또는 complete)
    notify_type = sys.argv[1] if len(sys.argv) > 1 else ""
    if notify_type not in ("permission", "complete"):
        sys.exit(0)

    # 웹훅 URL 확인
    webhook_url = os.environ.get("CLAUDE_SLACK_WEBHOOK_URL", "").strip()
    if not webhook_url:
        # stderr에 경고 출력 (Claude Code 훅 출력에 표시됨)
        print("[slack_notify] CLAUDE_SLACK_WEBHOOK_URL 환경 변수가 설정되지 않았습니다.", file=sys.stderr)
        sys.exit(0)

    # stdin에서 Hook JSON 데이터 읽기
    try:
        raw = sys.stdin.read()
        hook_data = json.loads(raw) if raw.strip() else {}
    except (json.JSONDecodeError, ValueError):
        hook_data = {}

    # 현재 작업 디렉토리 추출
    cwd = hook_data.get("cwd", "")
    project_name = get_project_name(cwd)
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    # 알림 타입에 맞는 페이로드 생성
    if notify_type == "permission":
        payload = build_permission_payload(project_name, timestamp)
    else:
        payload = build_complete_payload(project_name, timestamp)

    # Slack으로 전송 (오류 발생 시 stderr에 출력)
    try:
        send_slack_message(webhook_url, payload)
    except urllib.error.HTTPError as e:
        print(f"[slack_notify] Slack HTTP 오류: {e.code} {e.reason}", file=sys.stderr)
    except urllib.error.URLError as e:
        print(f"[slack_notify] Slack URL 오류: {e.reason}", file=sys.stderr)
    except OSError as e:
        print(f"[slack_notify] 네트워크 오류: {e}", file=sys.stderr)

    sys.exit(0)


if __name__ == "__main__":
    main()
