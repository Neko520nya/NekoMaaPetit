"""Registers ``neko520nya.next.cooking_recipe_scan``."""

from __future__ import annotations

from maa.custom_action import CustomAction

from neko520nya.agent.next.l1 import runtime_adapter
from neko520nya.agent.next.l4.cooking_recipe_scan import recipe_scan_task
from neko520nya.agent.registration import agent_action

from . import cooking


def assemble(context):
    return cooking.catalog_macros(runtime_adapter.runtime_ops(context))


@agent_action("neko520nya.next.cooking_recipe_scan")
class CookingRecipeScanAction(CustomAction):
    def run(self, context, argv):
        return recipe_scan_task(assemble(context))
