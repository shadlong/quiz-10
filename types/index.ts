import type { SorterResult } from "antd/es/table/interface";

export interface SorterInfo extends SorterResult<any> {
  columnKey?: string;
  order?: "ascend" | "descend" | null;
}
