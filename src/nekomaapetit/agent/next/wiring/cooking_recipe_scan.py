"""Registers ``nekomaapetit.next.cooking_recipe_scan``."""

from __future__ import annotations

from maa.custom_action import CustomAction

from nekomaapetit.agent.next.l1 import runtime_adapter
from nekomaapetit.agent.next.l4.cooking_recipe_scan import recipe_scan_task
from nekomaapetit.agent.registration import agent_action

from . import cooking


def assemble(context):
    return cooking.catalog_macros(runtime_adapter.runtime_ops(context))


@agent_action("nekomaapetit.next.cooking_recipe_scan")
class CookingRecipeScanAction(CustomAction):
    def run(self, context, argv):
        return recipe_scan_task(assemble(context))
