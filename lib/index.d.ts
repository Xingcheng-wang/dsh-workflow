import type { Context } from '@deepseek-ai/cordis';
import { Config } from './host/config.js';
import type { TradeFlowConfig } from './host/config.js';
export { Config };
export declare const name = "dsh-trade-flow";
export declare const inject: string[];
export declare function apply(ctx: Context, config: TradeFlowConfig): void;
