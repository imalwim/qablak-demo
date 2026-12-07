# SmsNotice

The text message the previous account holder receives when their port is released: shown to the operator exactly as sent.

Provide: `<div class="card sms">` with an `h3` (message icon and "Message to the previous tenant"), the masked number in `.to` (LTR), and the message. It is `note-ground` with a `note-line` border. The message always says three things: the lease ended according to Ejar, the balance stays on their account (with the amount), and the offer to move the subscription. Never show the new tenant's name.
