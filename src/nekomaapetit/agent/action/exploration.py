from __future__ import annotations

from maa.custom_action import CustomAction

from nekomaapetit.agent.daily.exploration import Exploration
from nekomaapetit.agent.registration import agent_action


@agent_action("nekomaapetit.exploration")
class ExplorationAction(CustomAction):
    def run(self, context, argv):
        del argv
        return Exploration(context).run_assist()
