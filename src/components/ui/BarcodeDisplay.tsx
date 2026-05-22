'use client';

import { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';

interface BarcodeProps {
  value: string;
  width?: number;
  height?: number;
  displayValue?: boolean;
  className?: string;
}

export default function BarcodeDisplay({
  value,
  width = 2,
  height = 60,
  displayValue = true,
  className = '',
}: BarcodeProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !value) return;
    try {
      JsBarcode(svgRef.current, value, {
        format: 'CODE128',
        width,
        height,
        displayValue,
        background: 'transparent',
        lineColor: '#e2e8f0',
        fontOptions: 'bold',
        font: 'monospace',
        fontSize: 11,
        textMargin: 4,
        margin: 8,
      });
    } catch {
      // Invalid value for barcode — silently ignore
    }
  }, [value, width, height, displayValue]);

  return <svg ref={svgRef} className={className} />;
}
