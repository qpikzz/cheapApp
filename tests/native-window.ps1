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
using System.Collections.Generic;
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

    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

    [DllImport("user32.dll")]
    public static extern bool EnumWindows(EnumWindowsProc callback, IntPtr lParam);

    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);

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

    public static IntPtr[] GetTopLevelWindows(int processId) {
        List<IntPtr> handles = new List<IntPtr>();
        EnumWindows(delegate(IntPtr hWnd, IntPtr lParam) {
            uint owner;
            GetWindowThreadProcessId(hWnd, out owner);
            if (owner == (uint)processId) {
                handles.Add(hWnd);
            }
            return true;
        }, IntPtr.Zero);
        return handles.ToArray();
    }
}
"@

function Get-WindowTitle {
    param([IntPtr]$Handle)

    $titleBuffer = New-Object System.Text.StringBuilder 512
    [void][CheapAppWin32]::GetWindowText($Handle, $titleBuffer, $titleBuffer.Capacity)
    return $titleBuffer.ToString()
}

function Get-WindowRecord {
    param([IntPtr]$Handle, [bool]$Visible)

    $rect = New-Object 'CheapAppWin32+RECT'
    [void][CheapAppWin32]::GetWindowRect($Handle, [ref]$rect)
    return [ordered]@{
        handle = $Handle.ToInt64()
        visible = $Visible
        title = Get-WindowTitle -Handle $Handle
        left = $rect.Left
        top = $rect.Top
        width = $rect.Right - $rect.Left
        height = $rect.Bottom - $rect.Top
    }
}

function Get-CheapAppWindowInfo {
    param([int]$Id)

    $process = Get-Process -Id $Id -ErrorAction Stop
    $allHandles = @([CheapAppWin32]::GetTopLevelWindows($Id))
    $windows = New-Object System.Collections.Generic.List[object]
    foreach ($handle in $allHandles) {
        if ([CheapAppWin32]::IsWindowVisible($handle)) {
            $windows.Add((Get-WindowRecord -Handle $handle -Visible $true))
        }
    }
    $windowArray = @($windows.ToArray())
    $count = $windowArray.Count
    if ($count -ne 1) {
        return [ordered]@{
            pid = $Id
            processName = $process.ProcessName
            windowFound = $false
            windowCount = $count
            topLevelWindowCount = $allHandles.Count
            windows = $windowArray
        }
    }

    $window = $windowArray[0]
    $handle = [IntPtr]$window.handle
    $placement = New-Object 'CheapAppWin32+WINDOWPLACEMENT'
    $placement.length = [System.Runtime.InteropServices.Marshal]::SizeOf([type][CheapAppWin32+WINDOWPLACEMENT])
    [void][CheapAppWin32]::GetWindowPlacement($handle, [ref]$placement)

    return [ordered]@{
        pid = $Id
        processName = $process.ProcessName
        windowFound = $true
        windowCount = $count
        topLevelWindowCount = $allHandles.Count
        handle = $window.handle
        title = $window.title
        visible = $window.visible
        showCommand = $placement.showCmd
        left = $window.left
        top = $window.top
        width = $window.width
        height = $window.height
        windows = $windowArray
    }
}

function Require-Window {
    param([int]$Id)

    $info = Get-CheapAppWindowInfo -Id $Id
    if (-not $info.windowFound -or $info.windowCount -ne 1) {
        throw "CheapApp process $Id must own exactly one visible top-level window; found $($info.windowCount)"
    }
    return $info
}

switch ($Action) {
    'info' {
        Get-CheapAppWindowInfo -Id $ProcessId | ConvertTo-Json -Depth 6 -Compress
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
        Get-CheapAppWindowInfo -Id $ProcessId | ConvertTo-Json -Depth 6 -Compress
    }
    'minimize' {
        $current = Require-Window -Id $ProcessId
        $handle = [IntPtr]$current.handle
        [void][CheapAppWin32]::ShowWindow($handle, 6)
        Start-Sleep -Milliseconds 250
        Get-CheapAppWindowInfo -Id $ProcessId | ConvertTo-Json -Depth 6 -Compress
    }
    'restore' {
        $current = Require-Window -Id $ProcessId
        $handle = [IntPtr]$current.handle
        [void][CheapAppWin32]::ShowWindow($handle, 9)
        Start-Sleep -Milliseconds 250
        Get-CheapAppWindowInfo -Id $ProcessId | ConvertTo-Json -Depth 6 -Compress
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
            windowCount = $current.windowCount
        } | ConvertTo-Json -Compress
    }
}
