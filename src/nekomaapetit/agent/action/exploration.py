from __future__ import annotations

from maa.custom_action import CustomAction

from nekomaapetit.agent.action.assist.hands import Hands
from nekomaapetit.agent.action.assist.kinds import KINDS
from nekomaapetit.agent.action.assist.loop import Loop
from nekomaapetit.agent.registration import agent_action


@agent_action("nekomaapetit.exploration")
class ExplorationAction(CustomAction):
    def run(self, context, argv):
        del argv
        return Loop(Hands(context), KINDS).run()
