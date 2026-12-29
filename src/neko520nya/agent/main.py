import io
import os
from pathlib import Path
import sys

if isinstance(sys.stdout, io.TextIOWrapper):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if isinstance(sys.stderr, io.TextIOWrapper):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

from neko520nya.agent.runtime_paths import data_directory
from neko520nya.paths import app_root

project_dir = app_root()
data_dir = data_directory(project_dir)

if not os.environ.get("MAAFW_BINARY_PATH"):
    for maafw_dir in (project_dir / "maafw", Path.cwd() / "maafw"):
        if maafw_dir.is_dir():
            os.environ["MAAFW_BINARY_PATH"] = str(maafw_dir)
            break

from maa.agent.agent_server import AgentServer
from maa.tasker import Tasker

from neko520nya.agent.log_rotation import configure_agent_log_rotation

import neko520nya.agent.action.album_sync
import neko520nya.agent.action.auto_recovery
import neko520nya.agent.action.bazaar_bridge_fishing
import neko520nya.agent.action.beachcombing
import neko520nya.agent.action.claim_tasks
import neko520nya.agent.action.close_game
import neko520nya.agent.action.coastal_fishing
import neko520nya.agent.action.coastal_route_test
import neko520nya.agent.action.cooking
import neko520nya.agent.action.custom_movement
import neko520nya.agent.action.daily_config
import neko520nya.agent.action.daily_tasks
import neko520nya.agent.action.exploration
import neko520nya.agent.action.flower_placement
import neko520nya.agent.action.game_key
import neko520nya.agent.action.glenn_food
import neko520nya.agent.action.glenn_sell
import neko520nya.agent.action.inland_lake_fishing
import neko520nya.agent.action.pond_route
import neko520nya.agent.action.island_map
import neko520nya.agent.action.map_player_locate
import neko520nya.agent.action.minimap_goto
import neko520nya.agent.action.motion_calibrate_action
import neko520nya.agent.action.music_play
import neko520nya.agent.action.npc_chat
import neko520nya.agent.action.open_meteors
import neko520nya.agent.action.recipe_explore
import neko520nya.agent.action.recipe_hint
import neko520nya.agent.action.shop_bulk_buy
import neko520nya.agent.action.shop_item_scan
import neko520nya.agent.action.star_visit
import neko520nya.agent.action.start_game
import neko520nya.agent.action.tree_chopping
import neko520nya.agent.action.tree_chopping_pickup
import neko520nya.agent.next.wiring.album_scan  # refactored edition (neko520nya.agent.next)
import neko520nya.agent.next.wiring.bag_scan  # refactored edition (neko520nya.agent.next)
import neko520nya.agent.next.wiring.cooking_inventory_scan  # refactored edition (neko520nya.agent.next)
import neko520nya.agent.next.wiring.cooking_recipe_scan  # refactored edition (neko520nya.agent.next)
import neko520nya.agent.next.wiring.cooking_auto_cook  # refactored edition (neko520nya.agent.next)
import neko520nya.agent.next.wiring.cooking_value_cook  # refactored edition (neko520nya.agent.next)
import neko520nya.agent.recognition.ui_template


def main():
    agent_log_dir = data_dir / "debug" / "agent"
    agent_log_dir.mkdir(parents=True, exist_ok=True)
    Tasker.set_log_dir(str(agent_log_dir))
    configure_agent_log_rotation(agent_log_dir, Tasker.set_log_dir)
    if len(sys.argv) < 2:
        print("Usage: python main.py <socket_id>")
        print("socket_id is provided by AgentIdentifier.")
        sys.exit(1)
    socket_id = sys.argv[-1]
    if not AgentServer.start_up(socket_id):
        raise RuntimeError("AgentServer failed to start")
    if os.environ.get("NEKO520NYA_NOTIFY_READY") == "1":
        print("NEKO520NYA_AGENT_READY", flush=True)
    AgentServer.join()
    AgentServer.shut_down()


if __name__ == "__main__":
    main()
