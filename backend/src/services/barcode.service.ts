// Barcode Scanner Service
// Handles USB HID barcode scanners connected to the server machine
// The scanner acts as a keyboard input device — it "types" the barcode value
// This service exposes a WebSocket endpoint that the frontend subscribes to
// for real-time barcode scan events.

import { WebSocket, WebSocketServer } from 'ws';

interface BarcodeEvent {
  type: 'barcode_scanned';
  barcode: string;
  timestamp: string;
  module?: string;
}

// Track active barcode scanner WebSocket clients per module
const scannerClients = new Map<string, Set<WebSocket>>();

export const registerScannerClient = (moduleId: string, ws: WebSocket): void => {
  if (!scannerClients.has(moduleId)) {
    scannerClients.set(moduleId, new Set());
  }
  scannerClients.get(moduleId)!.add(ws);
  console.log(`📷 Barcode scanner client connected for module: ${moduleId}`);
};

export const removeScannerClient = (moduleId: string, ws: WebSocket): void => {
  scannerClients.get(moduleId)?.delete(ws);
};

export const broadcastBarcode = (moduleId: string, barcode: string): void => {
  const clients = scannerClients.get(moduleId);
  if (!clients) return;

  const event: BarcodeEvent = {
    type: 'barcode_scanned',
    barcode: barcode.trim(),
    timestamp: new Date().toISOString(),
    module: moduleId,
  };

  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(event));
    }
  }
};

// HID API instructions for the browser frontend
// The Web HID API is available in Chrome/Edge 89+
// Frontend code to use (add to Supermarket.tsx):
export const BROWSER_HID_INSTRUCTIONS = `
// HOW TO USE USB BARCODE SCANNER IN BROWSER (Web HID API)
// Add this hook to Supermarket.tsx or any module that needs barcode scanning:

/*
import { useEffect, useRef } from 'react';

export function useBarcodeScanner(onScan: (barcode: string) => void) {
  const bufferRef = useRef('');
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    // Method 1: Keyboard input (works with any USB scanner in HID keyboard mode)
    const handleKeydown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input field
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      if (e.key === 'Enter') {
        if (bufferRef.current.length > 2) {
          onScan(bufferRef.current);
        }
        bufferRef.current = '';
        return;
      }

      // Only accept printable characters
      if (e.key.length === 1) {
        bufferRef.current += e.key;
        // Reset buffer after 100ms of no input (scanner completes fast)
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          if (bufferRef.current.length > 2) {
            onScan(bufferRef.current);
          }
          bufferRef.current = '';
        }, 100);
      }
    };

    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, [onScan]);
}

// Method 2: Web HID API (Chrome/Edge only, for native HID protocol)
export async function requestHIDScanner(): Promise<HIDDevice | null> {
  if (!('hid' in navigator)) {
    console.error('Web HID API not supported');
    return null;
  }
  try {
    const devices = await (navigator as any).hid.requestDevice({
      filters: [{ usagePage: 0x01 }] // Generic HID devices
    });
    return devices[0] || null;
  } catch (err) {
    console.error('HID device request failed:', err);
    return null;
  }
}
*/
`;

// Validate barcode format
export const validateBarcode = (barcode: string): boolean => {
  // EAN-13, EAN-8, UPC-A, UPC-E, Code 128, Code 39
  const patterns = [
    /^\d{13}$/,     // EAN-13
    /^\d{8}$/,      // EAN-8
    /^\d{12}$/,     // UPC-A
    /^[A-Z0-9\-\.\ \$\/\+\%]+$/, // Code 39
    /^[0-9A-Fa-f]+$/, // Code 128
  ];
  return patterns.some(p => p.test(barcode.trim()));
};

export const formatBarcodeForDisplay = (barcode: string): string => {
  // Format EAN-13 as groups for readability
  if (/^\d{13}$/.test(barcode)) {
    return `${barcode[0]} ${barcode.slice(1, 7)} ${barcode.slice(7)}`;
  }
  return barcode;
};
