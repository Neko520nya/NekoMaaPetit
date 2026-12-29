from __future__ import annotations

from maa.custom_action import CustomAction

from neko520nya.agent.daily.exploration import Exploration
from neko520nya.agent.registration import agent_action


@agent_action("neko520nya.exploration")
class ExplorationAction(CustomAction):
    def run(self, context, argv):
        del argv
        return Exploration(context).run_assist()
