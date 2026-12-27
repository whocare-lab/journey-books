/** 五折長卷共用尺寸。之後 Book 2 / 3 只要換面板內容即可沿用。 */
export const ACCORDION_PANELS = 5;
export const PANEL_W = 7.55;
export const PANEL_D = 11.7;
export const PANEL_THICK = 0.16;
export const FOLDED_ANGLE = Math.PI * 0.905;

export function panelLeftX(index: number): number {
  return -((ACCORDION_PANELS * PANEL_W) / 2) + index * PANEL_W;
}

export function panelCenterX(index: number): number {
  return panelLeftX(index) + PANEL_W / 2;
}
