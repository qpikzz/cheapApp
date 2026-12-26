param(
  [int]$ProcessId = 0,
  [ValidateSet('info', 'resize', 'minimize', 'restore', 'close')]
  [string]$Action = 'info',
  [int]$Width = 900,
  [int]$Height = 650,
  [long]$ExpectedHandle = 0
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

    [DllImport("user32.dll")]
    public static extern bool IsWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern IntPtr GetWindow(IntPtr hWnd, uint command);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    public static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    public static extern int GetClassName(IntPtr hWnd, StringBuilder text, int count);

    [DllImport("user32.dll")]
    private static extern int GetWindowLong(IntPtr hWnd, int index);

    public static uint GetWindowStyle(IntPtr hWnd) {
        return unchecked((uint)GetWindowLong(hWnd, -16));
    }

    public static uint GetWindowExStyle(IntPtr hWnd) {
        return unchecked((uint)GetWindowLong(hWnd, -20));
    }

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

$AppWindowClass = 'Tauri Window'
$AppWindowTitle = 'CheapApp'
$HelperClass = 'Tao Thread Event Target'
$HelperStyle = [uint32]2483027968
$HelperExStyle = [uint32]134742176

function Get-WindowTitle {
    param([IntPtr]$Handle)

    $titleBuffer = New-Object System.Text.StringBuilder 512
    [void][CheapAppWin32]::GetWindowText($Handle, $titleBuffer, $titleBuffer.Capacity)
    return $titleBuffer.ToString()
}

function Get-WindowClassName {
    param([IntPtr]$Handle)

    $classBuffer = New-Object System.Text.StringBuilder 512
    [void][CheapAppWin32]::GetClassName($Handle, $classBuffer, $classBuffer.Capacity)
    return $classBuffer.ToString()
}

function Get-WindowRecord {
    param([IntPtr]$Handle, [int]$ProcessId)

    $rect = New-Object 'CheapAppWin32+RECT'
    [void][CheapAppWin32]::GetWindowRect($Handle, [ref]$rect)
    $placement = New-Object 'CheapAppWin32+WINDOWPLACEMENT'
    $placement.length = [System.Runtime.InteropServices.Marshal]::SizeOf([type][CheapAppWin32+WINDOWPLACEMENT])
    [void][CheapAppWin32]::GetWindowPlacement($Handle, [ref]$placement)
    $owner = [CheapAppWin32]::GetWindow($Handle, 4)
    return [ordered]@{
        handle = $Handle.ToInt64()
        processId = $ProcessId
        visible = [CheapAppWin32]::IsWindowVisible($Handle)
        title = Get-WindowTitle -Handle $Handle
        className = Get-WindowClassName -Handle $Handle
        ownerHandle = $owner.ToInt64()
        style = [uint32][CheapAppWin32]::GetWindowStyle($Handle)
        exStyle = [uint32][CheapAppWin32]::GetWindowExStyle($Handle)
        showCommand = $placement.showCmd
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
        [void]$windows.Add((Get-WindowRecord -Handle $handle -ProcessId $Id))
    }
    $allWindows = @($windows.ToArray())
    $visibleWindows = @($allWindows | Where-Object { $_.visible })
    return [ordered]@{
        pid = $Id
        processName = $process.ProcessName
        topLevelWindowCount = $allWindows.Count
        visibleWindowCount = $visibleWindows.Count
        windows = $allWindows
    }
}

function Test-AppWindowRecord {
    param($Record, [int]$ExpectedPid)

    return (
        $Record.visible -eq $true -and
        $Record.processId -eq $ExpectedPid -and
        $Record.className -eq $AppWindowClass -and
        $Record.title -eq $AppWindowTitle -and
        $Record.ownerHandle -eq 0
    )
}

function Test-RuntimeHelperRecord {
    param($Record, [int]$ExpectedPid)

    return (
        $Record.visible -eq $true -and
        $Record.processId -eq $ExpectedPid -and
        $Record.className -eq $HelperClass -and
        $Record.title -eq '' -and
        $Record.ownerHandle -eq 0 -and
        $Record.left -eq 0 -and
        $Record.top -eq 0 -and
        $Record.width -eq 16 -and
        $Record.height -eq 16 -and
        ([uint32]$Record.style -eq $HelperStyle) -and
        ([uint32]$Record.exStyle -eq $HelperExStyle)
    )
}

function Test-PendingAppTitleRecord {
    param($Record, [int]$ExpectedPid)

    return (
        $Record.visible -eq $true -and
        $Record.processId -eq $ExpectedPid -and
        $Record.className -eq $AppWindowClass -and
        $Record.title -eq '' -and
        $Record.ownerHandle -eq 0
    )
}

function Get-CheapAppWindowSelection {
    param([int]$Id)

    $info = Get-CheapAppWindowInfo -Id $Id
    $apps = @()
    $helpers = @()
    $pending = @()
    $unknown = @()
    foreach ($window in $info.windows) {
        if ($window.visible -ne $true) {
            continue
        }
        if (Test-AppWindowRecord -Record $window -ExpectedPid $Id) {
            $apps += $window
        } elseif (Test-RuntimeHelperRecord -Record $window -ExpectedPid $Id) {
            $helpers += $window
        } elseif (Test-PendingAppTitleRecord -Record $window -ExpectedPid $Id) {
            $pending += $window
        } else {
            $unknown += $window
        }
    }
    return @{
        Info = $info
        Apps = $apps
        Helpers = $helpers
        Pending = $pending
        Unknown = $unknown
    }
}

function Require-Window {
    param([int]$Id, [long]$ExpectedHandle = 0)

    $selection = Get-CheapAppWindowSelection -Id $Id
    $unexpectedCount = $selection.Unknown.Count + $selection.Pending.Count
    if ($selection.Apps.Count -ne 1) {
        throw "CheapApp process $Id must own exactly one visible top-level Tauri Window titled CheapApp; found $($selection.Apps.Count) app window(s), $($selection.Helpers.Count) runtime helper(s), and $unexpectedCount unexpected visible window(s)."
    }
    if ($unexpectedCount -ne 0) {
        throw "CheapApp process $Id has $unexpectedCount unexpected visible top-level window(s) in addition to the app window."
    }
    if ($selection.Helpers.Count -gt 1) {
        throw "CheapApp process $Id has more than one confirmed runtime helper window."
    }
    $window = $selection.Apps[0]
    $handle = [IntPtr]$window.handle
    if ($ExpectedHandle -ne 0 -and [long]$window.handle -ne $ExpectedHandle) {
        throw "CheapApp window handle changed from $ExpectedHandle to $($window.handle) for process $Id."
    }
    if (-not [CheapAppWin32]::IsWindow($handle)) {
        throw "CheapApp window handle $($window.handle) is no longer valid."
    }
    return $window
}

switch ($Action) {
    'info' {
        Get-CheapAppWindowInfo -Id $ProcessId | ConvertTo-Json -Depth 6 -Compress
    }
    'resize' {
        $current = Require-Window -Id $ProcessId -ExpectedHandle $ExpectedHandle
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
        $current = Require-Window -Id $ProcessId -ExpectedHandle $ExpectedHandle
        $handle = [IntPtr]$current.handle
        [void][CheapAppWin32]::ShowWindow($handle, 6)
        Start-Sleep -Milliseconds 250
        Get-CheapAppWindowInfo -Id $ProcessId | ConvertTo-Json -Depth 6 -Compress
    }
    'restore' {
        $current = Require-Window -Id $ProcessId -ExpectedHandle $ExpectedHandle
        $handle = [IntPtr]$current.handle
        [void][CheapAppWin32]::ShowWindow($handle, 9)
        Start-Sleep -Milliseconds 250
        Get-CheapAppWindowInfo -Id $ProcessId | ConvertTo-Json -Depth 6 -Compress
    }
    'close' {
        $current = Require-Window -Id $ProcessId -ExpectedHandle $ExpectedHandle
        $handle = [IntPtr]$current.handle
        $ok = [CheapAppWin32]::PostMessage($handle, 0x0010, [IntPtr]::Zero, [IntPtr]::Zero)
        if (-not $ok) {
            throw "PostMessage(WM_CLOSE) failed for CheapApp process $ProcessId"
        }
        [ordered]@{
            pid = $ProcessId
            handle = $current.handle
            closeRequested = $true
            title = $current.title
        } | ConvertTo-Json -Compress
    }
}
