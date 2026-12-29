from __future__ import annotations

from maa.custom_action import CustomAction

from neko520nya.agent.client_config import parse_custom_param
from neko520nya.agent.message_log import write_message
from neko520nya.agent.registration import agent_action


@agent_action("LogMessageAction")
class LogMessageAction(CustomAction):
    def run(self, context, argv):
        params = parse_custom_param(argv.custom_action_param)
        msg = str(params.get("message") or "Neko520nya ready")
        write_message(msg, msg)
        return CustomAction.RunResult(success=True)


@agent_action("neko520nya.feature_settings")
class FeatureSettingsAction(CustomAction):
    """Settings carrier node (e.g., Neko520nya_FocusLost) read by task_control."""

    def run(self, context, argv):
        del context, argv
        return CustomAction.RunResult(success=True)
