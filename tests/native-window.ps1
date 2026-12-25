param(
  [int]$ProcessId = 0,
  [ValidateSet('info', 'resize', 'minimize', 'restore', 'close')]
  [string]$Action = 'info',
  [int]$Width = 900,
  [int]$Height = 650
)

$ErrorActionPreference = 'Stop'

Add-Type @"
using System;
using System.Runtime.InteropServices;
using System.Text;

public static class CheapAppWin32 {
    [StructLayout(LayoutKind.Sequential)]
    public struct RECT { public int Left; public int Top; public int Right; public int Bottom; }

    [StructLayout(LayoutKind.Sequential)]
    public struct POINT { public int X; public int Y; }

    [StructLayout(LayoutKind.Sequential)]
    public struct WINDOWPLACEMENT {
        public int length;
        public int flags;
        public int showCmd;
        public POINT ptMinPosition;
        public POINT ptMaxPosition;
        public RECT rcNormalPosition;
    }

    [DllImport("user32.dll")]
    public static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);

    [DllImport("user32.dll")]
    public static extern bool GetWindowPlacement(IntPtr hWnd, ref WINDOWPLACEMENT placement);

    [DllImport("user32.dll")]
    public static extern bool MoveWindow(IntPtr hWnd, int x, int y, int width, int height, bool repaint);

    [DllImport("user32.dll")]
    public static extern bool ShowWindow(IntPtr hWnd, int command);

    [DllImport("user32.dll")]
    public static extern bool PostMessage(IntPtr hWnd, uint message, IntPtr wParam, IntPtr lParam);

    [DllImport("user32.dll")]
    public static extern bool IsWindowVisible(IntPtr hWnd);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    public static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);
}
"@

function Get-CheapAppWindowInfo {
    param([int]$Id)

    $process = Get-Process -Id $Id -ErrorAction Stop
    $handle = $process.MainWindowHandle
    if ($handle -eq [IntPtr]::Zero) {
        return [ordered]@{
            pid = $Id
            windowFound = $false
        }
    }

    $rect = New-Object 'CheapAppWin32+RECT'
    [void][CheapAppWin32]::GetWindowRect($handle, [ref]$rect)

    $placement = New-Object 'CheapAppWin32+WINDOWPLACEMENT'
    $placement.length = [System.Runtime.InteropServices.Marshal]::SizeOf([type][CheapAppWin32+WINDOWPLACEMENT])
    [void][CheapAppWin32]::GetWindowPlacement($handle, [ref]$placement)

    $titleBuffer = New-Object System.Text.StringBuilder 512
    [void][CheapAppWin32]::GetWindowText($handle, $titleBuffer, $titleBuffer.Capacity)

    return [ordered]@{
        pid = $Id
        windowFound = $true
        handle = $handle.ToInt64()
        title = $titleBuffer.ToString()
        visible = [CheapAppWin32]::IsWindowVisible($handle)
        showCommand = $placement.showCmd
        left = $rect.Left
        top = $rect.Top
        width = $rect.Right - $rect.Left
        height = $rect.Bottom - $rect.Top
    }
}

function Require-Window {
    param([int]$Id)

    $info = Get-CheapAppWindowInfo -Id $Id
    if (-not $info.windowFound) {
        throw "CheapApp process $Id has no main window"
    }
    return $info
}

switch ($Action) {
    'info' {
        Get-CheapAppWindowInfo -Id $ProcessId | ConvertTo-Json -Compress
    }
    'resize' {
        $current = Require-Window -Id $ProcessId
        $left = if ($null -ne $current.left) { [int]$current.left } else { 100 }
        $top = if ($null -ne $current.top) { [int]$current.top } else { 100 }
        $handle = [IntPtr]$current.handle
        $ok = [CheapAppWin32]::MoveWindow($handle, $left, $top, $Width, $Height, $true)
        if (-not $ok) {
            throw "MoveWindow failed for CheapApp process $ProcessId"
        }
        Start-Sleep -Milliseconds 250
        Get-CheapAppWindowInfo -Id $ProcessId | ConvertTo-Json -Compress
    }
    'minimize' {
        $current = Require-Window -Id $ProcessId
        $handle = [IntPtr]$current.handle
        [void][CheapAppWin32]::ShowWindow($handle, 6)
        Start-Sleep -Milliseconds 250
        Get-CheapAppWindowInfo -Id $ProcessId | ConvertTo-Json -Compress
    }
    'restore' {
        $current = Require-Window -Id $ProcessId
        $handle = [IntPtr]$current.handle
        [void][CheapAppWin32]::ShowWindow($handle, 9)
        Start-Sleep -Milliseconds 250
        Get-CheapAppWindowInfo -Id $ProcessId | ConvertTo-Json -Compress
    }
    'close' {
        $current = Require-Window -Id $ProcessId
        $handle = [IntPtr]$current.handle
        $ok = [CheapAppWin32]::PostMessage($handle, 0x0010, [IntPtr]::Zero, [IntPtr]::Zero)
        if (-not $ok) {
            throw "PostMessage(WM_CLOSE) failed for CheapApp process $ProcessId"
        }
        [ordered]@{
            pid = $ProcessId
            closeRequested = $true
            title = $current.title
        } | ConvertTo-Json -Compress
    }
}
