# PhoneFrame

The device a phone app sits in when it is opened on a laptop; on a real phone the frame disappears and the app fills the screen.

Provide: `<div class="stagebox">` > `<div class="device">` > `<div class="screen [tn|ll]">`, starting with the status bar `.sbar` (clock, camera island, signal and battery), then the app. The frame is 390px wide (`phone-width`) in `device` with `radius-device` corners, the screen inset 11px at 44px corners, and it casts `shadow-2`. Under 560px the frame, status bar and backdrop are removed so the app owns the screen.

Show the app's empty state, never a blank screen: the tenant app waits with the mark, its lit dot breathing, and "No request yet". The header says "replies with Claude" with a lit square when Claude answers the chat, and "online" when the scripted agent does.
