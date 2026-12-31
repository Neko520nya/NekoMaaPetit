// ============================================================================
// NEKO 内置特殊任务系统
// ============================================================================

import type {
  TaskItem,
  InputOption,
  SwitchOption,
  SelectOption,
  OptionDefinition,
} from '@/types/interface';

/**
 * NEKO 特殊任务定义接口
 * 用于注册 NEKO 内置的特殊任务（通过 custom_action 实现）
 */
export interface NekoSpecialTaskDefinition {
  /** 任务唯一标识符，如 '__NEKO_SLEEP__' */
  taskName: string;
  /** MaaFramework 任务入口名，如 'NEKO_SLEEP' */
  entry: string;
  /** 虚拟 TaskItem 定义 */
  taskDef: TaskItem;
  /** 相关选项定义（键为选项 key） */
  optionDefs: Record<string, OptionDefinition>;
  /** 图标名称（对应 lucide-react 图标） */
  iconName:
    | 'Clock'
    | 'Zap'
    | 'Bell'
    | 'Timer'
    | 'Pause'
    | 'Play'
    | 'MessageSquare'
    | 'XCircle'
    | 'Power';
  /** 图标颜色 CSS 类 */
  iconColorClass: string;
}

// NEKO_SLEEP 特殊任务常量（保留向后兼容）
export const NEKO_SLEEP_TASK_NAME = '__NEKO_SLEEP__';
export const NEKO_SLEEP_ENTRY = 'NEKO_SLEEP';
export const NEKO_SLEEP_ACTION = 'NEKO_SLEEP_ACTION';

// NEKO_WAITUNTIL 特殊任务常量
export const NEKO_WAITUNTIL_TASK_NAME = '__NEKO_WAITUNTIL__';
export const NEKO_WAITUNTIL_ENTRY = 'NEKO_WAITUNTIL';
export const NEKO_WAITUNTIL_ACTION = 'NEKO_WAITUNTIL_ACTION';

// NEKO_LAUNCH 特殊任务常量
export const NEKO_LAUNCH_TASK_NAME = '__NEKO_LAUNCH__';
export const NEKO_LAUNCH_ENTRY = 'NEKO_LAUNCH';
export const NEKO_LAUNCH_ACTION = 'NEKO_LAUNCH_ACTION';

// NEKO_WEBHOOK 特殊任务常量
export const NEKO_WEBHOOK_TASK_NAME = '__NEKO_WEBHOOK__';
export const NEKO_WEBHOOK_ENTRY = 'NEKO_WEBHOOK';
export const NEKO_WEBHOOK_ACTION = 'NEKO_WEBHOOK_ACTION';

// NEKO_NOTIFY 特殊任务常量
export const NEKO_NOTIFY_TASK_NAME = '__NEKO_NOTIFY__';
export const NEKO_NOTIFY_ENTRY = 'NEKO_NOTIFY';
export const NEKO_NOTIFY_ACTION = 'NEKO_NOTIFY_ACTION';

// NEKO_KILLPROC 特殊任务常量
export const NEKO_KILLPROC_TASK_NAME = '__NEKO_KILLPROC__';
export const NEKO_KILLPROC_ENTRY = 'NEKO_KILLPROC';
export const NEKO_KILLPROC_ACTION = 'NEKO_KILLPROC_ACTION';

// NEKO_POWER 特殊任务常量
export const NEKO_POWER_TASK_NAME = '__NEKO_POWER__';
export const NEKO_POWER_ENTRY = 'NEKO_POWER';
export const NEKO_POWER_ACTION = 'NEKO_POWER_ACTION';

// 这类特殊任务不依赖游戏画面，固定 target 可避免在窗口消失后被空识别框拦截。
const NEKO_NON_VISUAL_CUSTOM_TARGET: [number, number, number, number] = [0, 0, 1, 1];

// NEKO_SLEEP 任务定义
const NEKO_SLEEP_TASK_DEF_INTERNAL: TaskItem = {
  name: NEKO_SLEEP_TASK_NAME,
  label: 'specialTask.sleep.label',
  entry: NEKO_SLEEP_ENTRY,
  option: ['__NEKO_SLEEP_OPTION__'],
  pipeline_override: {
    [NEKO_SLEEP_ENTRY]: {
      action: 'Custom',
      custom_action: NEKO_SLEEP_ACTION,
      target: NEKO_NON_VISUAL_CUSTOM_TARGET,
    },
  },
};

// NEKO_SLEEP 选项定义
const NEKO_SLEEP_OPTION_DEF_INTERNAL: InputOption = {
  type: 'input',
  label: 'specialTask.sleep.optionLabel',
  inputs: [
    {
      name: 'sleep_time',
      label: 'specialTask.sleep.inputLabel',
      default: '5',
      pipeline_type: 'int',
      verify: '^[1-9]\\d*$',
      pattern_msg: 'specialTask.sleep.inputError',
    },
  ],
  pipeline_override: {
    [NEKO_SLEEP_ENTRY]: {
      custom_action_param: {
        sleep_time: '{sleep_time}',
      },
    },
  },
};

// NEKO_WAITUNTIL 任务定义
const NEKO_WAITUNTIL_TASK_DEF_INTERNAL: TaskItem = {
  name: NEKO_WAITUNTIL_TASK_NAME,
  label: 'specialTask.waitUntil.label',
  entry: NEKO_WAITUNTIL_ENTRY,
  option: ['__NEKO_WAITUNTIL_OPTION__'],
  pipeline_override: {
    [NEKO_WAITUNTIL_ENTRY]: {
      action: 'Custom',
      custom_action: NEKO_WAITUNTIL_ACTION,
      target: NEKO_NON_VISUAL_CUSTOM_TARGET,
    },
  },
};

// NEKO_WAITUNTIL 选项定义（目标时间）
const NEKO_WAITUNTIL_OPTION_DEF_INTERNAL: InputOption = {
  type: 'input',
  label: 'specialTask.waitUntil.optionLabel',
  description: 'specialTask.waitUntil.optionDescription',
  inputs: [
    {
      name: 'target_time',
      label: 'specialTask.waitUntil.inputLabel',
      default: '08:00',
      pipeline_type: 'string',
      input_type: 'time',
    },
  ],
  pipeline_override: {
    [NEKO_WAITUNTIL_ENTRY]: {
      custom_action_param: {
        target_time: '{target_time}',
      },
    },
  },
};

// NEKO_LAUNCH 任务定义
const NEKO_LAUNCH_TASK_DEF_INTERNAL: TaskItem = {
  name: NEKO_LAUNCH_TASK_NAME,
  label: 'specialTask.launch.label',
  entry: NEKO_LAUNCH_ENTRY,
  option: [
    '__NEKO_LAUNCH_OPTION__',
    '__NEKO_LAUNCH_WAIT_OPTION__',
    '__NEKO_LAUNCH_SKIP_OPTION__',
    '__NEKO_LAUNCH_CMD_OPTION__',
  ],
  pipeline_override: {
    [NEKO_LAUNCH_ENTRY]: {
      action: 'Custom',
      custom_action: NEKO_LAUNCH_ACTION,
      target: NEKO_NON_VISUAL_CUSTOM_TARGET,
    },
  },
};

// NEKO_LAUNCH 输入选项定义（程序路径和参数）
const NEKO_LAUNCH_INPUT_OPTION_DEF_INTERNAL: InputOption = {
  type: 'input',
  label: 'specialTask.launch.optionLabel',
  inputs: [
    {
      name: 'program',
      label: 'specialTask.launch.programLabel',
      default: '',
      pipeline_type: 'string',
      input_type: 'file',
      placeholder: 'specialTask.launch.programPlaceholder',
    },
    {
      name: 'args',
      label: 'specialTask.launch.argsLabel',
      default: '',
      pipeline_type: 'string',
      placeholder: 'specialTask.launch.argsPlaceholder',
    },
  ],
  pipeline_override: {
    [NEKO_LAUNCH_ENTRY]: {
      custom_action_param: {
        program: '{program}',
        args: '{args}',
      },
    },
  },
};

// NEKO_LAUNCH 等待选项定义（是否等待进程退出）
const NEKO_LAUNCH_WAIT_OPTION_DEF_INTERNAL: SwitchOption = {
  type: 'switch',
  label: 'specialTask.launch.waitLabel',
  description: 'specialTask.launch.waitDescription',
  cases: [
    {
      name: 'Yes',
      label: 'specialTask.launch.waitYes',
      pipeline_override: {
        [NEKO_LAUNCH_ENTRY]: {
          custom_action_param: {
            wait_for_exit: true,
          },
        },
      },
    },
    {
      name: 'No',
      label: 'specialTask.launch.waitNo',
      pipeline_override: {
        [NEKO_LAUNCH_ENTRY]: {
          custom_action_param: {
            wait_for_exit: false,
          },
        },
      },
    },
  ],
  default_case: 'No',
};

// NEKO_LAUNCH 使用 cmd /c 启动选项定义（仅 Windows 生效）
const NEKO_LAUNCH_CMD_OPTION_DEF_INTERNAL: SwitchOption = {
  type: 'switch',
  label: 'specialTask.launch.cmdLabel',
  description: 'specialTask.launch.cmdDescription',
  cases: [
    {
      name: 'Yes',
      label: 'specialTask.launch.cmdYes',
      pipeline_override: {
        [NEKO_LAUNCH_ENTRY]: {
          custom_action_param: {
            use_cmd: true,
          },
        },
      },
    },
    {
      name: 'No',
      label: 'specialTask.launch.cmdNo',
      pipeline_override: {
        [NEKO_LAUNCH_ENTRY]: {
          custom_action_param: {
            use_cmd: false,
          },
        },
      },
    },
  ],
  default_case: 'No',
};

// NEKO_LAUNCH 跳过已运行选项定义
const NEKO_LAUNCH_SKIP_OPTION_DEF_INTERNAL: SwitchOption = {
  type: 'switch',
  label: 'specialTask.launch.skipLabel',
  description: 'specialTask.launch.skipDescription',
  cases: [
    {
      name: 'Yes',
      label: 'specialTask.launch.skipYes',
      pipeline_override: {
        [NEKO_LAUNCH_ENTRY]: {
          custom_action_param: {
            skip_if_running: true,
          },
        },
      },
    },
    {
      name: 'No',
      label: 'specialTask.launch.skipNo',
      pipeline_override: {
        [NEKO_LAUNCH_ENTRY]: {
          custom_action_param: {
            skip_if_running: false,
          },
        },
      },
    },
  ],
  default_case: 'No',
};

// NEKO_WEBHOOK 任务定义
const NEKO_WEBHOOK_TASK_DEF_INTERNAL: TaskItem = {
  name: NEKO_WEBHOOK_TASK_NAME,
  label: 'specialTask.webhook.label',
  entry: NEKO_WEBHOOK_ENTRY,
  option: ['__NEKO_WEBHOOK_OPTION__'],
  pipeline_override: {
    [NEKO_WEBHOOK_ENTRY]: {
      action: 'Custom',
      custom_action: NEKO_WEBHOOK_ACTION,
      target: NEKO_NON_VISUAL_CUSTOM_TARGET,
    },
  },
};

// NEKO_WEBHOOK 输入选项定义（URL）
const NEKO_WEBHOOK_OPTION_DEF_INTERNAL: InputOption = {
  type: 'input',
  label: 'specialTask.webhook.optionLabel',
  inputs: [
    {
      name: 'url',
      label: 'specialTask.webhook.urlLabel',
      default: '',
      pipeline_type: 'string',
      placeholder: 'specialTask.webhook.urlPlaceholder',
    },
  ],
  pipeline_override: {
    [NEKO_WEBHOOK_ENTRY]: {
      custom_action_param: {
        url: '{url}',
      },
    },
  },
};

// NEKO_NOTIFY 任务定义
const NEKO_NOTIFY_TASK_DEF_INTERNAL: TaskItem = {
  name: NEKO_NOTIFY_TASK_NAME,
  label: 'specialTask.notify.label',
  entry: NEKO_NOTIFY_ENTRY,
  option: ['__NEKO_NOTIFY_OPTION__'],
  pipeline_override: {
    [NEKO_NOTIFY_ENTRY]: {
      action: 'Custom',
      custom_action: NEKO_NOTIFY_ACTION,
      target: NEKO_NON_VISUAL_CUSTOM_TARGET,
    },
  },
};

// NEKO_NOTIFY 输入选项定义（通知标题和内容）
const NEKO_NOTIFY_OPTION_DEF_INTERNAL: InputOption = {
  type: 'input',
  label: 'specialTask.notify.optionLabel',
  inputs: [
    {
      name: 'title',
      label: 'specialTask.notify.titleLabel',
      default: 'NEKO',
      pipeline_type: 'string',
      placeholder: 'specialTask.notify.titlePlaceholder',
    },
    {
      name: 'body',
      label: 'specialTask.notify.bodyLabel',
      default: '',
      pipeline_type: 'string',
      placeholder: 'specialTask.notify.bodyPlaceholder',
    },
  ],
  pipeline_override: {
    [NEKO_NOTIFY_ENTRY]: {
      custom_action_param: {
        title: '{title}',
        body: '{body}',
      },
    },
  },
};

// NEKO_KILLPROC 任务定义
const NEKO_KILLPROC_TASK_DEF_INTERNAL: TaskItem = {
  name: NEKO_KILLPROC_TASK_NAME,
  label: 'specialTask.killProc.label',
  entry: NEKO_KILLPROC_ENTRY,
  option: ['__NEKO_KILLPROC_SELF_OPTION__'],
  pipeline_override: {
    [NEKO_KILLPROC_ENTRY]: {
      action: 'Custom',
      custom_action: NEKO_KILLPROC_ACTION,
      target: NEKO_NON_VISUAL_CUSTOM_TARGET,
    },
  },
};

// NEKO_KILLPROC 开关选项定义（是否结束自身）
const NEKO_KILLPROC_SELF_OPTION_DEF_INTERNAL: SwitchOption = {
  type: 'switch',
  label: 'specialTask.killProc.selfLabel',
  description: 'specialTask.killProc.selfDescription',
  cases: [
    {
      name: 'Yes',
      label: 'specialTask.killProc.selfYes',
      pipeline_override: {
        [NEKO_KILLPROC_ENTRY]: {
          custom_action_param: {
            kill_self: true,
          },
        },
      },
    },
    {
      name: 'No',
      label: 'specialTask.killProc.selfNo',
      option: ['__NEKO_KILLPROC_NAME_OPTION__'],
      pipeline_override: {
        [NEKO_KILLPROC_ENTRY]: {
          custom_action_param: {
            kill_self: false,
          },
        },
      },
    },
  ],
  default_case: 'Yes',
};

// NEKO_KILLPROC 输入选项定义（进程名称）
const NEKO_KILLPROC_NAME_OPTION_DEF_INTERNAL: InputOption = {
  type: 'input',
  label: 'specialTask.killProc.nameOptionLabel',
  inputs: [
    {
      name: 'process_name',
      label: 'specialTask.killProc.nameLabel',
      default: '',
      pipeline_type: 'string',
      placeholder: 'specialTask.killProc.namePlaceholder',
    },
  ],
  pipeline_override: {
    [NEKO_KILLPROC_ENTRY]: {
      custom_action_param: {
        process_name: '{process_name}',
      },
    },
  },
};

// NEKO_POWER 任务定义
const NEKO_POWER_TASK_DEF_INTERNAL: TaskItem = {
  name: NEKO_POWER_TASK_NAME,
  label: 'specialTask.power.label',
  entry: NEKO_POWER_ENTRY,
  option: ['__NEKO_POWER_OPTION__'],
  pipeline_override: {
    [NEKO_POWER_ENTRY]: {
      action: 'Custom',
      custom_action: NEKO_POWER_ACTION,
      target: NEKO_NON_VISUAL_CUSTOM_TARGET,
    },
  },
};

// NEKO_POWER 下拉选项定义（关机/重启/息屏/睡眠/静音/解除静音）
const NEKO_POWER_OPTION_DEF_INTERNAL: SelectOption = {
  type: 'select',
  label: 'specialTask.power.optionLabel',
  cases: [
    {
      name: 'shutdown',
      label: 'specialTask.power.shutdown',
      pipeline_override: {
        [NEKO_POWER_ENTRY]: {
          custom_action_param: {
            power_action: 'shutdown',
          },
        },
      },
    },
    {
      name: 'restart',
      label: 'specialTask.power.restart',
      pipeline_override: {
        [NEKO_POWER_ENTRY]: {
          custom_action_param: {
            power_action: 'restart',
          },
        },
      },
    },
    {
      name: 'screenoff',
      label: 'specialTask.power.screenoff',
      pipeline_override: {
        [NEKO_POWER_ENTRY]: {
          custom_action_param: {
            power_action: 'screenoff',
          },
        },
      },
    },
    {
      name: 'sleep',
      label: 'specialTask.power.sleep',
      pipeline_override: {
        [NEKO_POWER_ENTRY]: {
          custom_action_param: {
            power_action: 'sleep',
          },
        },
      },
    },
    {
      name: 'mute',
      label: 'specialTask.power.mute',
      pipeline_override: {
        [NEKO_POWER_ENTRY]: {
          custom_action_param: {
            power_action: 'mute',
          },
        },
      },
    },
    {
      name: 'unmute',
      label: 'specialTask.power.unmute',
      pipeline_override: {
        [NEKO_POWER_ENTRY]: {
          custom_action_param: {
            power_action: 'unmute',
          },
        },
      },
    },
  ],
  default_case: 'shutdown',
};

/**
 * NEKO 特殊任务注册表
 * 所有 NEKO 内置特殊任务都在这里注册
 * 添加新特殊任务只需在此注册表中添加新条目
 */
/**
 * NEKO 特殊任务注册表（按用户使用频率排序）
 * 所有 NEKO 内置特殊任务都在这里注册
 * 添加新特殊任务只需在此注册表中添加新条目
 *
 * 排序（不含"前置任务"，前置任务在 AddTaskPanel 中独立渲染）：
 */
export const NEKO_SPECIAL_TASKS: Record<string, NekoSpecialTaskDefinition> = {
  [NEKO_SLEEP_TASK_NAME]: {
    taskName: NEKO_SLEEP_TASK_NAME,
    entry: NEKO_SLEEP_ENTRY,
    taskDef: NEKO_SLEEP_TASK_DEF_INTERNAL,
    optionDefs: {
      __NEKO_SLEEP_OPTION__: NEKO_SLEEP_OPTION_DEF_INTERNAL,
    },
    iconName: 'Timer',
    iconColorClass: 'text-warning/80',
  },
  [NEKO_WAITUNTIL_TASK_NAME]: {
    taskName: NEKO_WAITUNTIL_TASK_NAME,
    entry: NEKO_WAITUNTIL_ENTRY,
    taskDef: NEKO_WAITUNTIL_TASK_DEF_INTERNAL,
    optionDefs: {
      __NEKO_WAITUNTIL_OPTION__: NEKO_WAITUNTIL_OPTION_DEF_INTERNAL,
    },
    iconName: 'Clock',
    iconColorClass: 'text-accent/80',
  },
  [NEKO_NOTIFY_TASK_NAME]: {
    taskName: NEKO_NOTIFY_TASK_NAME,
    entry: NEKO_NOTIFY_ENTRY,
    taskDef: NEKO_NOTIFY_TASK_DEF_INTERNAL,
    optionDefs: {
      __NEKO_NOTIFY_OPTION__: NEKO_NOTIFY_OPTION_DEF_INTERNAL,
    },
    iconName: 'MessageSquare',
    iconColorClass: 'text-info/80',
  },
  [NEKO_LAUNCH_TASK_NAME]: {
    taskName: NEKO_LAUNCH_TASK_NAME,
    entry: NEKO_LAUNCH_ENTRY,
    taskDef: NEKO_LAUNCH_TASK_DEF_INTERNAL,
    optionDefs: {
      __NEKO_LAUNCH_OPTION__: NEKO_LAUNCH_INPUT_OPTION_DEF_INTERNAL,
      __NEKO_LAUNCH_WAIT_OPTION__: NEKO_LAUNCH_WAIT_OPTION_DEF_INTERNAL,
      __NEKO_LAUNCH_SKIP_OPTION__: NEKO_LAUNCH_SKIP_OPTION_DEF_INTERNAL,
      __NEKO_LAUNCH_CMD_OPTION__: NEKO_LAUNCH_CMD_OPTION_DEF_INTERNAL,
    },
    iconName: 'Play',
    iconColorClass: 'text-success/80',
  },
  [NEKO_KILLPROC_TASK_NAME]: {
    taskName: NEKO_KILLPROC_TASK_NAME,
    entry: NEKO_KILLPROC_ENTRY,
    taskDef: NEKO_KILLPROC_TASK_DEF_INTERNAL,
    optionDefs: {
      __NEKO_KILLPROC_SELF_OPTION__: NEKO_KILLPROC_SELF_OPTION_DEF_INTERNAL,
      __NEKO_KILLPROC_NAME_OPTION__: NEKO_KILLPROC_NAME_OPTION_DEF_INTERNAL,
    },
    iconName: 'XCircle',
    iconColorClass: 'text-error/80',
  },
  [NEKO_POWER_TASK_NAME]: {
    taskName: NEKO_POWER_TASK_NAME,
    entry: NEKO_POWER_ENTRY,
    taskDef: NEKO_POWER_TASK_DEF_INTERNAL,
    optionDefs: {
      __NEKO_POWER_OPTION__: NEKO_POWER_OPTION_DEF_INTERNAL,
    },
    iconName: 'Power',
    iconColorClass: 'text-warning/80',
  },
  [NEKO_WEBHOOK_TASK_NAME]: {
    taskName: NEKO_WEBHOOK_TASK_NAME,
    entry: NEKO_WEBHOOK_ENTRY,
    taskDef: NEKO_WEBHOOK_TASK_DEF_INTERNAL,
    optionDefs: {
      __NEKO_WEBHOOK_OPTION__: NEKO_WEBHOOK_OPTION_DEF_INTERNAL,
    },
    iconName: 'Bell',
    iconColorClass: 'text-accent/80',
  },
};

/**
 * 判断是否为 NEKO 内置特殊任务
 * @param taskName 任务名称
 * @returns 是否为特殊任务
 */
export function isNekoSpecialTask(taskName: string): boolean {
  return taskName in NEKO_SPECIAL_TASKS;
}

/**
 * 获取 NEKO 特殊任务定义
 * @param taskName 任务名称
 * @returns 特殊任务定义，不存在则返回 undefined
 */
export function getNekoSpecialTask(taskName: string): NekoSpecialTaskDefinition | undefined {
  return NEKO_SPECIAL_TASKS[taskName];
}

/**
 * 通过选项键反查 NEKO 特殊任务的选项定义
 * 遍历所有注册的特殊任务，查找包含该 optionKey 的选项定义
 * @param optionKey 选项键，如 '__NEKO_LAUNCH_WAIT_OPTION__'
 * @returns 选项定义，不存在则返回 undefined
 */
export function findNekoOptionByKey(optionKey: string): OptionDefinition | undefined {
  for (const specialTask of Object.values(NEKO_SPECIAL_TASKS)) {
    const optionDef = specialTask.optionDefs[optionKey];
    if (optionDef) return optionDef;
  }
  return undefined;
}

/**
 * 获取所有 NEKO 特殊任务定义列表
 * @returns 特殊任务定义数组
 */
export function getAllNekoSpecialTasks(): NekoSpecialTaskDefinition[] {
  return Object.values(NEKO_SPECIAL_TASKS);
}

/**
 * 获取所有 NEKO 特殊任务参数列表
 * @returns 特殊任务参数记录
 */
export function getAllNekoSpecialTasksOptions(): Record<string, OptionDefinition> {
  let rec: Record<string, OptionDefinition> = {};
  getAllNekoSpecialTasks().forEach((specialTask) => {
    Object.entries(specialTask.optionDefs).forEach((t) => {
      rec[t[0]] = t[1];
    });
  });
  return rec;
}
