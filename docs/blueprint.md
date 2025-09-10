# **App Name**: Guardian Angel

## Core Features:

- Manual SOS Activation: Users can manually activate the SOS function by tapping a prominent button, which will send their current location to pre-defined contacts via WhatsApp with a default "I'm in danger" message.
- Contact Management: Users can add or remove contacts who will be alerted in case of an emergency.  Phone numbers must be valid to work with WhatsApp.
- Location Sharing via WhatsApp: The app integrates with the WhatsApp API to send the user's location and emergency message directly to their contacts, initiating a chat with the message pre-filled. If the WhatsApp application is not present, then the tool shows an error to the user
- Accident Detection via YOLOv8: Continuously monitors the phone's camera feed using a YOLOv8 object detection model to identify potential accident scenarios in real time.  This is a tool; the app uses the output of YOLO to automatically activate the SOS function.
- Automated SOS Trigger: If the accident detection model identifies a high-probability accident scenario, the app will automatically send the SOS message and location to the user's emergency contacts.  This feature will only engage if the confidence level from the accident detection model is above a certain threshold.
- User Permissions Management: The app will guide the user through the permission request process for camera access and location data, and fully explain why these permissions are needed. Location services must be enabled.

## Style Guidelines:

- Primary color: Deep sky blue (#41A7E5) to evoke trust and safety.
- Background color: Light gray (#F0F4F7) to ensure clarity and reduce eye strain.
- Accent color: Coral (#FF8360) to draw attention to critical actions and alerts.
- Body and headline font: 'PT Sans', a sans-serif font that combines modernity and a touch of warmth.
- Use clear, universal icons for key actions like 'SOS', 'Add Contact', and permission requests.
- The 'SOS' button should be the most prominent element, centrally located. Contacts and report features are positioned below.