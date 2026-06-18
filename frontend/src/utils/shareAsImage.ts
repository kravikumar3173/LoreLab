import html2canvas from "html2canvas";

/**
 * Safely shims computedStyles and CSS rule reads to rewrite oklch() color functions to rgb(a) equivalents,
 * preventing html2canvas from crashing on modern Tailwind CSS variables.
 */
async function withOklchShim<T>(action: () => Promise<T>): Promise<T> {
  const originalGetPropertyValue = CSSStyleDeclaration.prototype.getPropertyValue;
  const originalGetComputedStyle = window.getComputedStyle;

  const replaceModernColorsWithRgb = (str: any): any => {
    if (typeof str !== "string") return str;
    if (!str.includes("oklch") && !str.includes("oklab")) return str;

    const parseVal = (val: string, max = 1) => {
      if (val.endsWith("%")) {
        return (parseFloat(val) / 100) * max;
      }
      return parseFloat(val);
    };

    const convertL_A_B_ToRgb = (l: number, a_val: number, b_val: number, alpha: number) => {
      const lmsL = l + 0.3963377774 * a_val + 0.2158037573 * b_val;
      const lmsM = l - 0.1055613458 * a_val - 0.0638541728 * b_val;
      const lmsS = l - 0.0894841775 * a_val - 1.2914855480 * b_val;

      const l_ = lmsL * lmsL * lmsL;
      const m_ = lmsM * lmsM * lmsM;
      const s_ = lmsS * lmsS * lmsS;

      const rLinear = +4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
      const gLinear = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
      const bLinear = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.7076147010 * s_;

      const compress = (x: number) => {
        if (x <= 0.0031308) {
          return 12.92 * x;
        }
        return 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
      };

      const r = Math.max(0, Math.min(255, Math.round(compress(rLinear) * 255)));
      const g = Math.max(0, Math.min(255, Math.round(compress(gLinear) * 255)));
      const b = Math.max(0, Math.min(255, Math.round(compress(bLinear) * 255)));

      if (alpha < 1) {
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      }
      return `rgb(${r}, ${g}, ${b})`;
    };

    let processed = str;

    // 1. Convert oklch(L C H [/ A]) to rgb
    if (processed.includes("oklch")) {
      processed = processed.replace(/oklch\(\s*([-+.\d%eE]+)\s+([-+.\d%eE]+)\s+([-+.\d%eE]+)(?:\s*\/\s*([-+.\d%eE]+))?\s*\)/gi, (match, p1, p2, p3, p4) => {
        try {
          const l = parseVal(p1);
          const c = parseVal(p2);
          const h = parseVal(p3, 360);
          let a = p4 ? parseVal(p4) : 1;
          if (p4 && p4.endsWith("%")) {
            a = parseFloat(p4) / 100;
          }

          const hRad = (h * Math.PI) / 180;
          const a_val = c * Math.cos(hRad);
          const b_val = c * Math.sin(hRad);

          return convertL_A_B_ToRgb(l, a_val, b_val, a);
        } catch {
          return match;
        }
      });
    }

    // 2. Convert oklab(L a b [/ A]) to rgb
    if (processed.includes("oklab")) {
      processed = processed.replace(/oklab\(\s*([-+.\d%eE]+)\s+([-+.\d%eE]+)\s+([-+.\d%eE]+)(?:\s*\/\s*([-+.\d%eE]+))?\s*\)/gi, (match, p1, p2, p3, p4) => {
        try {
          const l = parseVal(p1);
          const a_val = parseVal(p2);
          const b_val = parseVal(p3);
          let a = p4 ? parseVal(p4) : 1;
          if (p4 && p4.endsWith("%")) {
            a = parseFloat(p4) / 100;
          }

          return convertL_A_B_ToRgb(l, a_val, b_val, a);
        } catch {
          return match;
        }
      });
    }

    return processed;
  };

  // Proxy getPropertyValue
  CSSStyleDeclaration.prototype.getPropertyValue = function(property: string) {
    const value = originalGetPropertyValue.call(this, property);
    return replaceModernColorsWithRgb(value);
  };

  // Proxy window.getComputedStyle
  window.getComputedStyle = function(element: Element, pseudoElt?: string | null) {
    const style = originalGetComputedStyle.call(window, element, pseudoElt);
    return new Proxy(style, {
      get(target, prop) {
        if (prop === "getPropertyValue") {
          return (p: string) => replaceModernColorsWithRgb(target.getPropertyValue(p));
        }
        const val = (target as any)[prop];
        if (typeof val === "string") {
          return replaceModernColorsWithRgb(val);
        }
        if (typeof val === "function") {
          return val.bind(target);
        }
        return val;
      }
    }) as any;
  };

  // Proxy cssText getter if present
  let cssTextRestorer: (() => void) | null = null;
  const cssTextDescriptor = Object.getOwnPropertyDescriptor(CSSStyleDeclaration.prototype, "cssText");
  if (cssTextDescriptor && cssTextDescriptor.get) {
    const originalGet = cssTextDescriptor.get;
    Object.defineProperty(CSSStyleDeclaration.prototype, "cssText", {
      ...cssTextDescriptor,
      get() {
        return replaceModernColorsWithRgb(originalGet.call(this));
      }
    });
    cssTextRestorer = () => {
      Object.defineProperty(CSSStyleDeclaration.prototype, "cssText", cssTextDescriptor);
    };
  }

  try {
    return await action();
  } finally {
    CSSStyleDeclaration.prototype.getPropertyValue = originalGetPropertyValue;
    window.getComputedStyle = originalGetComputedStyle;
    if (cssTextRestorer) {
      cssTextRestorer();
    }
  }
}

/**
 * Captures an HTML element and triggers a mock download of it as a PNG.
 */
export async function shareAsImage(elementId: string, filename: string = "lorelab-card.png") {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error("No element found with id:", elementId);
    return;
  }

  try {
    // Inject a small delay to allow animations to settle
    await new Promise((resolve) => setTimeout(resolve, 350));

    // Compile holding the shim alive
    const canvas = await withOklchShim(async () => {
      return await html2canvas(element, {
        useCORS: true,
        backgroundColor: "#0A0A0F",
        scale: 2, // Retain crystal clear resolution
        logging: false,
      });
    });

    const dataUrl = canvas.toDataURL("image/png");

    // Check if web share API is supported on mobile
    if (navigator.share && navigator.canShare && /Mobi|Android|iPhone/i.test(navigator.userAgent)) {
      try {
        const response = await fetch(dataUrl);
        const blob = await response.blob();
        const file = new File([blob], filename, { type: "image/png" });

        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: "LoreLab Breakdown",
            text: "Check out this internet culture breakdown by LoreLab!"
          });
          return;
        }
      } catch (err) {
        console.warn("Navigator.share aborted or failed:", err);
      }
    }

    // Default download trigger on desktop/tablet/fallback
    const link = document.createElement("a");
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error("Error creating PNG representation:", error);
    throw new Error("Failed to generate image.");
  }
}
