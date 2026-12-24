import { createContext, useContext } from "react";
export const Locale = createContext((x) => x);
export const useT = () => useContext(Locale);
const words = Object.fromEntries(
  `Student|വിദ്യാർഥി
Select exam|പരീക്ഷ തിരഞ്ഞെടുക്കുക
Welcome,|സ്വാഗതം,
My Mistake Book|എന്റെ തെറ്റുപുസ്തകം
Latest result|ഏറ്റവും പുതിയ ഫലം
Fantastic! You got every question right!|അഭിനന്ദനങ്ങൾ! എല്ലാ ഉത്തരവും ശരിയായി!
Well done! Keep building on your best score.|മിടുക്ക്! അടുത്ത തവണ ഇതിലും മികച്ച മാർക്ക് നേടാം.
Keep practising. Every question is a chance to learn.|പരിശീലനം തുടരൂ. ഓരോ ചോദ്യവും പഠിക്കാനുള്ള അവസരമാണ്.
Review wrong and unanswered questions from published online exams.|ഫലം പ്രസിദ്ധീകരിച്ച ഓൺലൈൻ പരീക്ഷകളിൽ തെറ്റിയതും ഉത്തരം എഴുതാത്തതുമായ ചോദ്യങ്ങൾ വീണ്ടും പഠിക്കാം.
No questions to review here yet.|ഇവിടെ ഇപ്പോൾ വീണ്ടും പഠിക്കാനുള്ള ചോദ്യങ്ങളില്ല.
Your questions will appear after results are published.|ഫലം പ്രസിദ്ധീകരിച്ച ശേഷം ചോദ്യങ്ങൾ ഇവിടെ കാണാം.
Your answer|നിങ്ങളുടെ ഉത്തരം
Ask your teacher for the correct answer.|ശരിയുത്തരം അധ്യാപകനോട് ചോദിക്കൂ.
Writing|എഴുതുന്നു
If you have unanswered questions at 30 minutes, you get 10 more minutes automatically.|30 മിനിറ്റിൽ എല്ലാ ചോദ്യങ്ങൾക്കും ഉത്തരം നൽകിയില്ലെങ്കിൽ 10 മിനിറ്റ് കൂടി തനിയെ ലഭിക്കും.
Automatic 10 minutes added|10 മിനിറ്റ് കൂടി തനിയെ ലഭിച്ചു
The first 10 minutes are automatic.|ആദ്യത്തെ 10 മിനിറ്റ് അധികസമയം തനിയെ ലഭിക്കും.
Start your 30-minute timer? Unfinished tests get 10 extra minutes automatically. Saved answers go to your teacher when time runs out.|30 മിനിറ്റ് പരീക്ഷ തുടങ്ങട്ടെ? പൂർത്തിയായില്ലെങ്കിൽ 10 മിനിറ്റ് കൂടി തനിയെ ലഭിക്കും. സമയം തീരുമ്പോൾ സൂക്ഷിച്ച ഉത്തരങ്ങൾ അധ്യാപകന് ലഭിക്കും.
Time ended. Your saved answers are available to your teacher.|സമയം കഴിഞ്ഞു. സൂക്ഷിച്ച ഉത്തരങ്ങൾ അധ്യാപകന് ലഭ്യമാണ്.
Students who never started are absent. Review incomplete attempts under Manage paper.|പരീക്ഷ തുടങ്ങാത്തവരെയാണ് ഹാജരാകാത്തവരായി കണക്കാക്കുന്നത്. പൂർത്തിയാകാത്ത ഉത്തരങ്ങൾ പരീക്ഷാ നടത്തിപ്പിൽ പരിശോധിക്കാം.
Saved answers available for review|സൂക്ഷിച്ച ഉത്തരങ്ങൾ പരിശോധിക്കാം
Equal scores share a rank. Absent and unmarked entries are unranked.|തുല്യ മാർക്കിന് ഒരേ റാങ്ക്. ഹാജരാകാത്തവർക്കും മാർക്ക് നൽകാത്തവർക്കും റാങ്കില്ല.
The subject teacher must approve publication.|വിഷയാധ്യാപകന്റെ അംഗീകാരത്തോടെ മാത്രമേ പ്രസിദ്ധീകരിക്കാനാവൂ.
Students see this key after publication. Marks stay unchanged.|ഫലപ്രഖ്യാപനത്തിനു ശേഷം വിദ്യാർഥികൾക്ക് ഉത്തരസൂചിക കാണാം. മാർക്കിൽ മാറ്റമില്ല.
Check every answer and hint. Order determines the daily units.|ഓരോ ഉത്തരവും സൂചനയും പരിശോധിക്കുക. ക്രമമനുസരിച്ചാണ് ദിവസത്തെ യൂണിറ്റുകൾ വരുന്നത്.
Build a bank of up to 100 questions per topic. Review the answers and hints before publishing units of 1–5 questions.|ഓരോ പാഠഭാഗത്തിനും 100 ചോദ്യങ്ങൾ വരെ ചേർക്കാം. ഉത്തരങ്ങളും സൂചനകളും പരിശോധിച്ച് 1 മുതൽ 5 വരെ ചോദ്യങ്ങളുള്ള യൂണിറ്റുകൾ പ്രസിദ്ധീകരിക്കുക.
Create a topic to get started.|ആദ്യം ഒരു പാഠഭാഗം ചേർക്കുക.
Use one page at a time. Check the extracted text before adding questions. Photos and scans need AI permission below.|ഒരേസമയം ഒരു പേജ് ഉപയോഗിക്കുക. ചോദ്യങ്ങൾ ചേർക്കുംമുമ്പ് വായിച്ചെടുത്ത വാചകങ്ങൾ പരിശോധിക്കുക. ഫോട്ടോയും സ്കാൻ ചെയ്ത പേജും വായിക്കാൻ താഴെ അനുമതി നൽകുക.
Practice|പരിശീലനം
Daily practice|ദൈനംദിന പരിശീലനം
Practice is ready|പരിശീലനം തയ്യാറാണ്
subjects|വിഷയങ്ങൾ
Open practice|പരിശീലനത്തിലേക്ക്
All topics|എല്ലാ പാഠഭാഗങ്ങളും
Create topic|പാഠഭാഗം ചേർക്കുക
Working…|കാത്തിരിക്കൂ…
A little practice every day|ദിവസവും അല്പം പരിശീലനം
Practice library|പരിശീലന ശേഖരം
One unit per subject each day. A correct first try earns one point. Get a hint and try again if needed. Resets at midnight IST.|ഓരോ വിഷയത്തിലും ദിവസവും ഒരു യൂണിറ്റ്. ആദ്യ ശ്രമത്തിൽ ശരിയായാൽ ഒരു മാർക്ക്. തെറ്റിയാൽ സൂചനയോടെ വീണ്ടും ശ്രമിക്കാം. ഇന്ത്യൻ സമയം അർധരാത്രിയിൽ അടുത്ത അവസരം ലഭിക്കും.
Completed|പൂർത്തിയായി
In progress|തുടരുന്നു
Come back tomorrow|നാളെ വീണ്ടും വരൂ
Ready|തയ്യാർ
Paused|നിർത്തിവച്ചു
units|യൂണിറ്റുകൾ
per unit|ഓരോ യൂണിറ്റിലും
Resume|തുടരുക
Daily limit|ഇന്നത്തെ അവസരം കഴിഞ്ഞു
Start practice|പരിശീലനം തുടങ്ങുക
Leaderboard|റാങ്ക് പട്ടിക
No published practice yet.|പരിശീലന ചോദ്യങ്ങൾ ഇതുവരെ പ്രസിദ്ധീകരിച്ചിട്ടില്ല.
Unit|യൂണിറ്റ്
Practice complete|പരിശീലനം പൂർത്തിയായി
Try once more|ഒരിക്കൽ കൂടി ശ്രമിക്കൂ
Check answer|ഉത്തരം പരിശോധിക്കുക
Correct with hint|സൂചന ഉപയോഗിച്ച് ശരിയാക്കി
Correct answer|ശരിയായ ഉത്തരം
Entire topic|മുഴുവൻ പാഠഭാഗം
Question|ചോദ്യം
Best first-try score per question from completed units. Ties share a rank.|പൂർത്തിയാക്കിയ യൂണിറ്റുകളിലെ ഓരോ ചോദ്യത്തിന്റെയും മികച്ച ആദ്യശ്രമ മാർക്ക്. തുല്യ മാർക്കിന് ഒരേ റാങ്ക്.
(You)|(നിങ്ങൾ)
No completed units yet.|ഇതുവരെ ആരും യൂണിറ്റ് പൂർത്തിയാക്കിയിട്ടില്ല.
Hint|സൂചന
Edit answer key|ഉത്തരസൂചിക തിരുത്തുക
Save answer key|ഉത്തരസൂചിക സൂക്ഷിക്കുക
Question analysis|ചോദ്യവിശകലനം
Highest error rate first · Graded online answers only|ഏറ്റവും കൂടുതൽ തെറ്റിയവ ആദ്യം · മൂല്യനിർണയം നടത്തിയ ഓൺലൈൻ ഉത്തരങ്ങൾ മാത്രം
Add image|ചിത്രം ചേർക്കുക
Remove image|ചിത്രം നീക്കുക
Loading image…|ചിത്രം ലോഡ് ചെയ്യുന്നു…
Retry image|ചിത്രം വീണ്ടും തുറക്കുക
Correct answer (optional)|ശരിയായ ഉത്തരം (നിർബന്ധമില്ല)
Topic settings|പാഠഭാഗ ക്രമീകരണം
Topic|പാഠഭാഗം
Questions per unit|ഒരു യൂണിറ്റിലെ ചോദ്യങ്ങൾ
Source material|പഠനസാമഗ്രി
Use mock paper|മോക്ക് ടെസ്റ്റ് ചോദ്യങ്ങൾ ഉപയോഗിക്കുക
Add typed questions|ടൈപ്പ് ചെയ്ത ചോദ്യങ്ങൾ ചേർക്കുക
Import a photo, PDF page or text file|ഫോട്ടോ, പി.ഡി.എഫ്. പേജ് അല്ലെങ്കിൽ ടെക്സ്റ്റ് ഫയൽ ചേർക്കുക
PDF page|പി.ഡി.എഫ്. പേജ്
Read into source material|പഠനസാമഗ്രിയിലേക്ക് ചേർക്കുക
Draft count|ചോദ്യങ്ങളുടെ എണ്ണം
Extract questions|ചോദ്യങ്ങൾ വേർതിരിക്കുക
Generate similar questions|സമാന ചോദ്യങ്ങൾ തയ്യാറാക്കുക
Question bank|ചോദ്യശേഖരം
Add question|ചോദ്യം ചേർക്കുക
Save and review|സൂക്ഷിച്ച് പരിശോധിക്കുക
Pause practice|പരിശീലനം നിർത്തിവയ്ക്കുക
Approve and publish|അംഗീകരിച്ച് പ്രസിദ്ധീകരിക്കുക
I checked all questions, answers and hints. Publish these units to students and lock this version.|എല്ലാ ചോദ്യങ്ങളും ഉത്തരങ്ങളും സൂചനകളും പരിശോധിച്ചു. വിദ്യാർഥികൾക്കായി പ്രസിദ്ധീകരിച്ച് ഈ പതിപ്പ് ഉറപ്പിക്കുക.
Allow Cloudflare AI to process this topic and selected material for drafts. Use permitted material without student information.|ഈ പാഠഭാഗവും തിരഞ്ഞെടുത്ത സാമഗ്രിയും ഉപയോഗിക്കാൻ Cloudflare AI-ന് അനുമതി നൽകുന്നു. കുട്ടികളുടെ വിവരങ്ങളില്ലാത്ത, ഉപയോഗാനുമതിയുള്ള സാമഗ്രികൾ മാത്രം നൽകുക.
Not yet started|ആരംഭിച്ചിട്ടില്ല
Attended online|ഓൺലൈനായി എഴുതി
Attended offline|ഓഫ്‌ലൈനായി എഴുതി
No submission|ഉത്തരം സമർപ്പിച്ചിട്ടില്ല
New start window|പുതിയ പ്രവേശന സമയം
Offline score|ഓഫ്‌ലൈൻ മാർക്ക്
Save offline score|ഓഫ്‌ലൈൻ മാർക്ക് സൂക്ഷിക്കുക
Mark absent|ഹാജരായില്ലെന്ന് രേഖപ്പെടുത്തുക
Reset timer|സമയം പുനഃക്രമീകരിക്കുക
Now|ഇപ്പോൾ
Confirm changes?|മാറ്റങ്ങൾ ഉറപ്പാക്കണോ?
This updates published results and ranks.|പ്രസിദ്ധീകരിച്ച ഫലങ്ങളും റാങ്കുകളും മാറും.
Saved answers stay. The student gets 30 minutes from re-entry. Ask them to refresh and start again.|സൂക്ഷിച്ച ഉത്തരങ്ങൾ നിലനിൽക്കും. പേജ് പുതുക്കി വീണ്ടും പരീക്ഷ തുടങ്ങുമ്പോൾ 30 മിനിറ്റ് ലഭിക്കും.
Allow restart now|ഇപ്പോൾ വീണ്ടും തുടങ്ങാൻ അനുവദിക്കുക
Or choose a new start window|അല്ലെങ്കിൽ പുതിയ പ്രവേശന സമയം തിരഞ്ഞെടുക്കുക
Schedule restart|പുതിയ സമയം നിശ്ചയിക്കുക
Your timer was reset. Open the paper again.|സമയം പുനഃക്രമീകരിച്ചു. പരീക്ഷ വീണ്ടും തുറക്കുക.
Tap a count to see names.|പേരുകൾ കാണാൻ എണ്ണത്തിൽ തൊടുക.
Writing means the timer is running.|സമയം അവസാനിക്കാത്തവരെയാണ് എഴുതുന്നവരായി കാണിക്കുന്നത്.
No submission counts as absent after time expires. Select a name to record an offline score.|സമയം കഴിഞ്ഞിട്ടും ഉത്തരം സമർപ്പിക്കാത്തവർ ഹാജരല്ല. ഓഫ്‌ലൈൻ മാർക്ക് ചേർക്കാൻ പേര് തിരഞ്ഞെടുക്കുക.
Personal best|എന്റെ മികച്ച നേട്ടം
Well done! You made the top 5.|അഭിനന്ദനങ്ങൾ! ആദ്യ അഞ്ച് റാങ്കുകളിൽ ഇടം നേടി.
Online submissions are locked.|ഓൺലൈനായി സമർപ്പിച്ച ഉത്തരങ്ങൾ മാറ്റാനാവില്ല.
Invalid offline score.|ഓഫ്‌ലൈൻ മാർക്ക് പരിശോധിക്കുക.
Close entry and wait for this timer to end.|പ്രവേശനം അവസാനിപ്പിച്ച് സമയം കഴിയുന്നതുവരെ കാത്തിരിക്കുക.
Remove trial paper|പരിശീലന പേപ്പർ നീക്കുക
Remove question|ചോദ്യം നീക്കുക
Attempts|പരീക്ഷയെഴുതിയവർ
Remove this trial paper? Its questions, attempts and results will be hidden from exams and reports. You can restore it while the subject slot is empty.|ഈ പരിശീലന പേപ്പർ നീക്കട്ടെ? ചോദ്യങ്ങളും ഉത്തരങ്ങളും ഫലങ്ങളും പരീക്ഷകളിലും റിപ്പോർട്ടുകളിലും കാണിക്കില്ല. ഈ വിഷയത്തിന് പകരം പേപ്പർ ഇല്ലെങ്കിൽ തിരികെ കൊണ്ടുവരാം.
Trial paper removed|പരിശീലന പേപ്പർ നീക്കി
Removed trial papers|നീക്കിയ പരിശീലന പേപ്പറുകൾ
Removed on|നീക്കിയ തീയതി
Status|സ്ഥിതി
Subject in use|മറ്റൊരു പേപ്പർ നിലവിലുണ്ട്
This subject already has a paper.|ഈ വിഷയത്തിന് മറ്റൊരു പേപ്പർ നിലവിലുണ്ട്.
Restore paper|പേപ്പർ തിരികെ കൊണ്ടുവരുക
Restore this paper with its original schedule, attempts and results?|പഴയ സമയക്രമവും ഉത്തരങ്ങളും ഫലങ്ങളും സഹിതം ഈ പേപ്പർ തിരികെ കൊണ്ടുവരട്ടെ?
Paper restored|പേപ്പർ തിരികെ കൊണ്ടുവന്നു
Series timetable|പരീക്ഷാപരമ്പരയുടെ സമയക്രമം
Exam date|പരീക്ഷാ തീയതി
Start time|ആരംഭ സമയം
Entry window (minutes)|പ്രവേശന സമയം (മിനിറ്റ്)
Entry window|പ്രവേശന സമയം
Start before|ഇതിനു മുമ്പ് തുടങ്ങുക
30 minutes from starting|തുടങ്ങുമ്പോൾ മുതൽ 30 മിനിറ്റ്
Assign a date to each subject. The teacher can add questions before release.|ഓരോ വിഷയത്തിനും തീയതി നിശ്ചയിക്കുക. പരീക്ഷ തുടങ്ങും മുമ്പ് അധ്യാപകർക്ക് ചോദ്യങ്ങൾ ചേർക്കാം.
Assign date|തീയതി നിശ്ചയിക്കുക
The entry window controls when students can begin. Each gets 30 minutes from starting.|നിശ്ചിത സമയത്തിനുള്ളിൽ പരീക്ഷ തുടങ്ങണം. ഓരോ കുട്ടിക്കും തുടങ്ങുമ്പോൾ മുതൽ 30 മിനിറ്റ് ലഭിക്കും.
Cancel this schedule and any individual times?|പരീക്ഷാസമയവും കുട്ടികൾക്കായി പ്രത്യേകം നൽകിയ സമയവും റദ്ദാക്കട്ടെ?
Questions needed|ചോദ്യങ്ങൾ ചേർക്കണം
Questions scheduled|ചോദ്യങ്ങൾ നിശ്ചിത സമയത്ത് ലഭ്യമാകും
Save scheduled questions|നിശ്ചിത പരീക്ഷയുടെ ചോദ്യങ്ങൾ സൂക്ഷിക്കുക
Individual schedule|വ്യക്തിഗത പരീക്ഷാസമയം
For students who have not started. This replaces the class time for the selected student only.|പരീക്ഷ തുടങ്ങാത്ത കുട്ടികൾക്ക് മാത്രം. തിരഞ്ഞെടുത്ത കുട്ടിക്ക് പൊതുസമയത്തിന് പകരം ഈ സമയം ലഭിക്കും.
Save individual time|പ്രത്യേക സമയം നൽകുക
Individual time saved|പ്രത്യേക സമയം നൽകി
Use class time|പൊതുസമയം ഉപയോഗിക്കുക
Class time restored|പൊതുസമയം പുനഃസ്ഥാപിച്ചു
Extra time requests|അധിക സമയത്തിനുള്ള അപേക്ഷകൾ
Deadline|അവസാന സമയം
Add 10 minutes|10 മിനിറ്റ് അനുവദിക്കുക
10 minutes added|10 മിനിറ്റ് കൂടി അനുവദിച്ചു
Decline|നിരസിക്കുക
Decline this request?|അപേക്ഷ നിരസിക്കട്ടെ?
Waiting for time approval|അധിക സമയത്തിനുള്ള അനുമതി കാത്തിരിക്കുന്നു
Request declined|അപേക്ഷ നിരസിച്ചു
Request 10 extra minutes|10 മിനിറ്റ് കൂടി ആവശ്യപ്പെടുക
Request sent|അപേക്ഷ അയച്ചു
Keep working. Approval is required before the timer ends.|ഉത്തരം എഴുതുന്നത് തുടരുക. സമയം തീരും മുമ്പ് അനുമതി ലഭിക്കണം.
Close entry|പ്രവേശനം അവസാനിപ്പിക്കുക
Close class entry now? Running timers and individual start windows will continue.|പൊതുപ്രവേശനം അവസാനിപ്പിക്കട്ടെ? പരീക്ഷ എഴുതുന്നവരുടെ സമയവും പ്രത്യേകമായി അനുവദിച്ച സമയവും മാറില്ല.
Start your 30-minute timer now? Answer every question in order. Only completed tests are submitted when time runs out.|30 മിനിറ്റ് പരീക്ഷ തുടങ്ങട്ടെ? ക്രമത്തിൽ എല്ലാ ചോദ്യങ്ങൾക്കും ഉത്തരം എഴുതണം. സമയം തീരുമ്പോൾ പൂർത്തിയായ പരീക്ഷകൾ മാത്രം സമർപ്പിക്കും.
This student has already started.|ഈ കുട്ടി പരീക്ഷ തുടങ്ങിക്കഴിഞ്ഞു.
The timer has ended.|സമയം അവസാനിച്ചു.
An extension has already been requested.|അധിക സമയം നേരത്തേ ആവശ്യപ്പെട്ടിട്ടുണ്ട്.
There is no pending request.|അപേക്ഷ ബാക്കിയില്ല.
Wait for active timers to finish.|നടക്കുന്ന പരീക്ഷകൾ അവസാനിക്കുന്നതുവരെ കാത്തിരിക്കുക.
An individual start window is still pending.|ഒരു കുട്ടിക്ക് പ്രത്യേകമായി നൽകിയ സമയം ബാക്കിയുണ്ട്.
Reschedule the paper before uploading questions.|ചോദ്യങ്ങൾ ചേർക്കും മുമ്പ് പുതിയ സമയം നിശ്ചയിക്കുക.
Add questions first.|ആദ്യം ചോദ്യങ്ങൾ ചേർക്കുക.
In progress|പരീക്ഷ എഴുതുന്നു
Individual slot|പ്രത്യേക സമയം
Active timers|പരീക്ഷ എഴുതുന്നവർ
Your exam countdown appears 30 minutes before the scheduled start.|പരീക്ഷ തുടങ്ങുന്നതിന് 30 മിനിറ്റ് മുമ്പ് ശേഷിക്കുന്ന സമയം ഇവിടെ കാണാം.
Upcoming exam|വരാനിരിക്കുന്ന പരീക്ഷ
Current Exam|നിലവിലെ പരീക്ഷ
Previous Results|മുൻ ഫലങ്ങൾ
No previous results yet|മുൻ പരീക്ഷാഫലങ്ങൾ ലഭ്യമല്ല
No exam open right now|ഇപ്പോൾ പരീക്ഷയില്ല
Starts in|തുടങ്ങാൻ ബാക്കി
Checking availability…|പരീക്ഷ ലഭ്യമാണോ എന്ന് പരിശോധിക്കുന്നു…
Teachers|അധ്യാപകർ
Edit role|ചുമതല മാറ്റുക
Save role|ചുമതല സേവ് ചെയ്യുക
Removed teacher logins|പ്രവേശനം നീക്കിയ അധ്യാപകർ
Teacher login removed|അധ്യാപകന്റെ പ്രവേശനം നീക്കി
Teacher login restored|അധ്യാപകന്റെ പ്രവേശനം പുനഃസ്ഥാപിച്ചു
Teacher role updated|അധ്യാപകന്റെ വിഷയം മാറ്റി
Remove teacher access? This signs the teacher out and keeps all papers and results.|അധ്യാപകന്റെ പ്രവേശനം നീക്കട്ടെ? അധ്യാപകൻ ലോഗൗട്ട് ആകും. എല്ലാ ചോദ്യപേപ്പറുകളും ഫലങ്ങളും സൂക്ഷിക്കും.
Saving changes signs the teacher out. Their next login gives access only to the selected subject.|മാറ്റം സേവ് ചെയ്താൽ അധ്യാപകൻ ലോഗൗട്ട് ആകും. വീണ്ടും ലോഗിൻ ചെയ്യുമ്പോൾ തിരഞ്ഞെടുത്ത വിഷയത്തിൽ മാത്രമേ പ്രവേശനം ലഭിക്കൂ.
Data changed. Refresh and try again.|വിവരങ്ങൾ മാറി. പേജ് പുതുക്കി വീണ്ടും ശ്രമിക്കുക.
Login access|പ്രവേശനം
Remove login|പ്രവേശനം നീക്കുക
Restore login|പ്രവേശനം പുനഃസ്ഥാപിക്കുക
Removed student logins|പ്രവേശനം നീക്കിയ വിദ്യാർഥികൾ
Student login removed|വിദ്യാർഥിയുടെ പ്രവേശനം നീക്കി
Student login restored|വിദ്യാർഥിയുടെ പ്രവേശനം പുനഃസ്ഥാപിച്ചു
Remove login access? This signs the student out and keeps past results.|പ്രവേശനം നീക്കട്ടെ? വിദ്യാർഥി ലോഗൗട്ട് ആകും. പഴയ ഫലങ്ങൾ സൂക്ഷിക്കും.
Restore this login with its existing password?|നിലവിലെ പാസ്‌വേഡ് ഉപയോഗിച്ച് പ്രവേശനം പുനഃസ്ഥാപിക്കട്ടെ?
Answer every question before submitting.|സമർപ്പിക്കുന്നതിന് മുമ്പ് എല്ലാ ചോദ്യങ്ങൾക്കും ഉത്തരം എഴുതുക.
Answer each question to unlock the next one.|ഉത്തരം നൽകിയാൽ അടുത്ത ചോദ്യം കാണാം.
Answer question|ഈ ചോദ്യത്തിന് ഉത്തരം എഴുതുക
answered|ഉത്തരങ്ങൾ നൽകി
Submit all answers now? You cannot edit them afterwards.|എല്ലാ ഉത്തരങ്ങളും സമർപ്പിക്കട്ടെ? പിന്നീട് തിരുത്താനാകില്ല.
Answer every question in order. When time runs out, only fully answered tests are submitted. Start now?|എല്ലാ ചോദ്യങ്ങൾക്കും ക്രമത്തിൽ ഉത്തരമെഴുതുക. സമയം കഴിയുമ്പോൾ എല്ലാ ഉത്തരങ്ങളും നൽകിയാൽ മാത്രമേ പരീക്ഷ സമർപ്പിക്കപ്പെടൂ. തുടങ്ങട്ടെ?
Time ended before all questions were answered. This attempt is not ranked.|എല്ലാ ചോദ്യങ്ങൾക്കും ഉത്തരം എഴുതുന്നതിന് മുമ്പ് സമയം കഴിഞ്ഞു. ഈ പരീക്ഷയ്ക്ക് റാങ്കില്ല.
Close now? Only fully answered tests will be submitted. Partial attempts will be marked incomplete.|പരീക്ഷ അവസാനിപ്പിക്കട്ടെ? എല്ലാ ഉത്തരങ്ങളും നൽകിയവരുടെ പേപ്പർ മാത്രമേ സമർപ്പിക്കൂ. ബാക്കിയുള്ളവ അപൂർണമായി രേഖപ്പെടുത്തും.
Teacher|അധ്യാപകൻ
Admin|അഡ്മിൻ
Students|വിദ്യാർഥികൾ
Malayalam|മലയാളം
English|ഇംഗ്ലീഷ്
EVS|പരിസരപഠനം
Maths|ഗണിതം
GK|പൊതുവിജ്ഞാനം
Password|പാസ്‌വേഡ്
Invalid batch.|പട്ടിക പരിശോധിക്കുക.
Duplicate or invalid ID.|ആവർത്തിച്ചതോ തെറ്റായതോ ആയ ഐഡി.
Unable to download template.|മാതൃക ഡൗൺലോഡ് ചെയ്യാനായില്ല.
Unable to download report. Please retry.|റിപ്പോർട്ട് ഡൗൺലോഡ് ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കുക.
Import stopped. Check accounts before retrying.|ഇറക്കുമതി തടസ്സപ്പെട്ടു. വീണ്ടും ശ്രമിക്കുന്നതിന് മുൻപ് അക്കൗണ്ടുകൾ പരിശോധിക്കുക.
Excel file|എക്സൽ ഫയൽ
Enter a series name.|പരമ്പരയ്ക്ക് പേര് നൽകുക.
Series already exists.|ഈ പരമ്പര നേരത്തേ സൃഷ്ടിച്ചിട്ടുണ്ട്.
Choose an unused ID with 2–32 letters, digits, dots, underscores or hyphens.|2 മുതൽ 32 വരെ ഇംഗ്ലീഷ് അക്ഷരങ്ങൾ, അക്കങ്ങൾ, ഡോട്ട്, അടിവര, ഹൈഫൻ എന്നിവ ഉപയോഗിച്ച് മറ്റൊരു ഐഡി നൽകുക.
Too many attempts. Try again in 5 minutes.|അഞ്ച് മിനിറ്റ് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക.
Check your current password and permission.|നിലവിലെ പാസ്‌വേഡും അനുമതിയും പരിശോധിക്കുക.
Access denied|അനുമതിയില്ല
No records yet.|വിവരങ്ങളൊന്നുമില്ല.
Hide password|പാസ്‌വേഡ് മറയ്ക്കുക
Show password|പാസ്‌വേഡ് കാണിക്കുക
Print / PDF|പ്രിന്റ് / PDF
Equal scores share a rank. Absent or incomplete entries are unranked.|തുല്യ മാർക്കിന് ഒരേ റാങ്ക്. ഹാജരാകാത്തവർക്കും പരീക്ഷ പൂർത്തിയാക്കാത്തവർക്കും റാങ്കില്ല.
Series|പരീക്ഷാപരമ്പര
Filter by subject|വിഷയം തിരഞ്ഞെടുക്കുക
All subjects|എല്ലാ വിഷയങ്ങളും
Papers|പരീക്ഷകൾ
Absent|ഹാജരായില്ല
Saraswathi Vijayam UPS|സരസ്വതി വിജയം യു പി സ്കൂൾ
Chendayad|ചെണ്ടയാട്
Sign out|പുറത്തുകടക്കുക
Need help?|സഹായം വേണോ?
Sign-in help|ലോഗിൻ സഹായം
Choose your role and use the login ID and password issued by the school. For a forgotten password, contact your school admin.|നിങ്ങളുടെ വിഭാഗം തിരഞ്ഞെടുത്ത് സ്കൂൾ നൽകിയ ഐഡിയും പാസ്‌വേഡും ഉപയോഗിക്കുക. പാസ്‌വേഡ് മറന്നെങ്കിൽ സ്കൂൾ അഡ്മിനെ ബന്ധപ്പെടുക.
Close|അടയ്ക്കുക
LP MOCK TEST PORTAL|എൽ പി മാതൃകാപരീക്ഷ
CM Kids|സി എം കിഡ്സ്
Scholarship Exam|സ്കോളർഷിപ്പ് പരീക്ഷ
Set up admin|അഡ്മിൻ അക്കൗണ്ട് തുറക്കുക
Welcome back!|സ്വാഗതം!
Create the school password for login ID admin.|admin എന്ന ഐഡിക്ക് പാസ്‌വേഡ് നൽകുക.
Sign in to your mock test portal.|മാതൃകാപരീക്ഷയ്ക്കായി ലോഗിൻ ചെയ്യുക.
Login ID|ലോഗിൻ ഐഡി
Enter your login ID|ലോഗിൻ ഐഡി നൽകുക
At least 8 characters|കുറഞ്ഞത് 8 അക്ഷരങ്ങൾ
Enter your password|പാസ്‌വേഡ് നൽകുക
Create admin account|അഡ്മിൻ അക്കൗണ്ട് സൃഷ്ടിക്കുക
Sign in|ലോഗിൻ ചെയ്യുക
Back to sign in|ലോഗിനിലേക്ക് മടങ്ങുക
Set up school admin|സ്കൂൾ അഡ്മിനെ സജ്ജമാക്കുക
Forgot password?|പാസ്‌വേഡ് മറന്നോ?
Refresh|പുതുക്കുക
My mock tests|എന്റെ മാതൃകാപരീക്ഷകൾ
Mock test papers|മാതൃകാ ചോദ്യപേപ്പറുകൾ
Series name, e.g. Mock Test 1|പരമ്പരയുടെ പേര്, ഉദാ. മാതൃകാപരീക്ഷ 1
New series name|പുതിയ പരമ്പരയുടെ പേര്
Create series|പരമ്പര സൃഷ്ടിക്കുക
Create a series and add students in Accounts before opening the first paper.|ആദ്യ പരീക്ഷ തുടങ്ങും മുമ്പ് പരമ്പര സൃഷ്ടിച്ച് അക്കൗണ്ടുകളിൽ വിദ്യാർഥികളെ ചേർക്കുക.
Your papers will appear here when your teacher opens a test.|അധ്യാപകർ പരീക്ഷകൾ നൽകുമ്പോൾ ഇവിടെ കാണാം.
Ask the school admin to create a series.|പരീക്ഷാപരമ്പര സൃഷ്ടിക്കാൻ അഡ്മിനോട് ആവശ്യപ്പെടുക.
questions ·|ചോദ്യങ്ങൾ ·
marks|മാർക്ക്
Submitted · Awaiting result|സമർപ്പിച്ചു · ഫലം കാത്തിരിക്കുന്നു
No paper yet|ചോദ്യപേപ്പർ ലഭ്യമല്ല
Edit draft|കരട് തിരുത്തുക
Add questions|ചോദ്യങ്ങൾ ചേർക്കുക
View result|ഫലം കാണുക
View submission|ഉത്തരങ്ങൾ കാണുക
Upcoming|ഉടൻ ആരംഭിക്കും
Resume test|പരീക്ഷ തുടരുക
Take test|പരീക്ഷ എഴുതുക
View paper|പേപ്പർ കാണുക
Manage paper|പരീക്ഷ നിയന്ത്രിക്കുക
Paste up to 20 questions. Use one per line or start each numbered question with 1. or 2. to keep options on separate lines. Each question carries one mark.|20 ചോദ്യങ്ങൾ വരെ പേസ്റ്റ് ചെയ്യാം. ഓരോ വരിയിലും ഒരു ചോദ്യം നൽകുക. ഓപ്ഷനുകൾ വേറെ വരികളിലാണെങ്കിൽ ചോദ്യങ്ങൾക്ക് 1., 2. എന്നിങ്ങനെ നമ്പർ നൽകുക. ഓരോ ചോദ്യത്തിനും ഒരു മാർക്ക്.
Questions|ചോദ്യങ്ങൾ
Preview ·|പരിശോധിക്കുക ·
Cancel|റദ്ദാക്കുക
Save draft|കരട് സൂക്ഷിക്കുക
Back to papers|പരീക്ഷകളിലേക്ക്
Your score ·|നിങ്ങളുടെ മാർക്ക് ·
Answer all questions|എല്ലാ ചോദ്യങ്ങൾക്കും ഉത്തരം എഴുതുക
Paper closed|പരീക്ഷ അവസാനിച്ചു
Class average ·|ക്ലാസ് ശരാശരി ·
Answer|ഉത്തരം
No answer|ഉത്തരമില്ല
Write your answer|ഉത്തരം എഴുതുക
✓ Correct|✓ ശരി
✗ Wrong|✗ തെറ്റ്
Save answers|ഉത്തരങ്ങൾ സൂക്ഷിക്കുക
Submit test|സമർപ്പിക്കുക
submitted ·|സമർപ്പിച്ചു ·
marked|പരിശോധിച്ചു
Open paper|ഇപ്പോൾ തുടങ്ങുക
Close submissions|പരീക്ഷ അവസാനിപ്പിക്കുക
Publish results|ഫലം പ്രസിദ്ധീകരിക്കുക
Pending|ബാക്കി
View|കാണുക
Mark answers|മൂല്യനിർണയം
Correct|ശരി
Wrong|തെറ്റ്
Save marks ·|മാർക്ക് സൂക്ഷിക്കുക ·
My progress|എന്റെ പുരോഗതി
Exam progress|പരീക്ഷാ പുരോഗതി
Published papers|ഫലം പ്രസിദ്ധീകരിച്ച പരീക്ഷകൾ
Most common mistakes|ഏറ്റവും കൂടുതൽ തെറ്റിയ ചോദ്യങ്ങൾ
Attendance|ഹാജർ
Rank lists|റാങ്ക് പട്ടികകൾ
· Overall|· ആകെ
Total /|ആകെ /
Incomplete|അപൂർണം
Overall ranks will appear after all five papers are published.|അഞ്ചു വിഷയങ്ങളുടെയും ഫലം പ്രസിദ്ധീകരിച്ച ശേഷം ആകെ റാങ്ക് കാണാം.
No papers opened yet.|പരീക്ഷകൾ തുടങ്ങിയിട്ടില്ല.
Final|അന്തിമം
Provisional|താൽക്കാലികം
Score /|മാർക്ക് /
Unmarked|പരിശോധിച്ചിട്ടില്ല
School accounts|സ്കൂൾ അക്കൗണ്ടുകൾ
Accounts|അക്കൗണ്ടുകൾ
Create an account|പുതിയ അക്കൗണ്ട്
Role|വിഭാഗം
Teaching subject|പഠിപ്പിക്കുന്ന വിഷയം
Full name|മുഴുവൻ പേര്
Edit name|പേര് തിരുത്തുക
Save name|പേര് സൂക്ഷിക്കുക
Student name updated|വിദ്യാർഥിയുടെ പേര് തിരുത്തി
Unique login ID|പ്രത്യേക ലോഗിൻ ഐഡി
Create account|അക്കൗണ്ട് സൃഷ്ടിക്കുക
Reset password ·|പാസ്‌വേഡ് മാറ്റുക ·
Save new password|പുതിയ പാസ്‌വേഡ് സൂക്ഷിക്കുക
Students and teachers|വിദ്യാർഥികളും അധ്യാപകരും
Requested|അനുമതി ആവശ്യപ്പെട്ടു
Revoke permission|അനുമതി പിൻവലിക്കുക
Allow once|ഒരിക്കൽ അനുവദിക്കുക
Reset|പുനഃക്രമീകരിക്കുക
Change password|പാസ്‌വേഡ് മാറ്റുക
Waiting for admin approval. Refresh to check again.|അഡ്മിന്റെ അനുമതി കാത്തിരിക്കുന്നു. വീണ്ടും പരിശോധിക്കാൻ പുതുക്കുക.
Ask the school admin for permission to change your password.|പാസ്‌വേഡ് മാറ്റാൻ അഡ്മിന്റെ അനുമതി തേടുക.
Request permission|അനുമതി തേടുക
Current password|നിലവിലെ പാസ്‌വേഡ്
New password|പുതിയ പാസ്‌വേഡ്
Update password|പാസ്‌വേഡ് പുതുക്കുക
Secure access for students and staff|വിദ്യാർഥികൾക്കും ജീവനക്കാർക്കും സുരക്ഷിത പ്രവേശനം
Paper|പരീക്ഷ
My score|മാർക്ക്
Progress|പുരോഗതി
Class average|ക്ലാസ് ശരാശരി
Difference|വ്യത്യാസം
Present|ഹാജർ
Average %|ശരാശരി %
Missing|ബാക്കി
Absentees / pending while open|ഹാജരാകാത്തവർ / സമർപ്പിക്കാനുള്ളവർ
Question|ചോദ്യം
Wrong / marked|തെറ്റ് / പരിശോധിച്ചത്
Error rate|തെറ്റിന്റെ ശതമാനം
Score|മാർക്ക്
Rank|റാങ്ക്
Review|പരിശോധിക്കുക
Name|പേര്
Password change|പാസ്‌വേഡ് മാറ്റം
Recovery|വീണ്ടെടുക്കൽ
Draft|കരട്
Scheduled|സമയം നിശ്ചയിച്ചു
Open|ആരംഭിച്ചു
Closed|അവസാനിച്ചു
Published|പ്രസിദ്ധീകരിച്ചു
None|ആരുമില്ല
Exam schedule|പരീക്ഷാസമയം
Each student gets 30 minutes or until closing, whichever comes first. Add all students before scheduling.|പരീക്ഷയ്ക്ക് പരമാവധി 30 മിനിറ്റ്. നിശ്ചിത സമയത്ത് പരീക്ഷ അവസാനിക്കും. സമയം നിശ്ചയിക്കുന്നതിന് മുമ്പ് എല്ലാവരെയും ചേർക്കുക.
Opens|തുടങ്ങുന്നത്
Closes|അവസാനിക്കുന്നത്
Update schedule|സമയം മാറ്റുക
Schedule paper|സമയം നിശ്ചയിക്കുക
Cancel schedule|സമയം റദ്ദാക്കുക
Time left|ബാക്കി സമയം
Autosave on|താനേ സൂക്ഷിക്കും
Saving…|സൂക്ഷിക്കുന്നു…
Saved|സൂക്ഷിച്ചു
Save failed. Retrying…|സൂക്ഷിക്കാനായില്ല. വീണ്ടും ശ്രമിക്കുന്നു…
30 minutes maximum|പരമാവധി 30 മിനിറ്റ്
Import students from Excel|Excel വഴി വിദ്യാർഥികളെ ചേർക്കുക
Download template|മാതൃക ഡൗൺലോഡ് ചെയ്യുക
Use the first sheet. Enter one student per row and keep passwords private. Format IDs and passwords as text to preserve leading zeros.|ആദ്യ ഷീറ്റിൽ ഓരോ വരിയിലും ഒരു കുട്ടിയുടെ വിവരങ്ങൾ നൽകുക. ഐഡിയും പാസ്‌വേഡും ടെക്സ്റ്റായി നൽകുക. പാസ്‌വേഡുകൾ രഹസ്യമായി സൂക്ഷിക്കുക.
Create student accounts|വിദ്യാർഥികളെ ചേർക്കുക
Students added|ചേർത്ത വിദ്യാർഥികൾ
Individual report|വ്യക്തിഗത റിപ്പോർട്ട്
Individual progress report|വ്യക്തിഗത പുരോഗതി റിപ്പോർട്ട്
Download PDF|PDF ഡൗൺലോഡ് ചെയ്യുക
Achievement badges|നേട്ടങ്ങളുടെ ബാഡ്ജുകൾ
First paper|ആദ്യ പരീക്ഷ
Complete one paper|ഒരു പരീക്ഷ പൂർത്തിയാക്കുക
High scorer|ഉയർന്ന മാർക്ക്
Score at least 80%|80% മാർക്ക് നേടുക
Perfect score|മുഴുവൻ മാർക്ക്
Get every answer right|എല്ലാ ഉത്തരങ്ങളും ശരിയാക്കുക
Improving|മുന്നേറ്റം
Raise your percentage in the same subject|ഒരേ വിഷയത്തിൽ മാർക്ക് ശതമാനം ഉയർത്തുക
All five|അഞ്ചും പൂർത്തിയാക്കി
Complete all five subjects in a series|ഒരു പരമ്പരയിലെ അഞ്ച് പരീക്ഷകളും പൂർത്തിയാക്കുക
Earned|നേടി
Locked|ഇനിയും നേടാം
Start now? Your answers will be submitted automatically after 30 minutes or at closing time.|തുടങ്ങട്ടെ? 30 മിനിറ്റ് കഴിയുമ്പോഴോ പരീക്ഷ അവസാനിക്കുമ്പോഴോ ഉത്തരങ്ങൾ താനേ സമർപ്പിക്കും.
unanswered. Submit now? Answers will be final.|ഉത്തരങ്ങൾ ബാക്കി. ഇപ്പോൾ സമർപ്പിക്കട്ടെ? പിന്നീട് തിരുത്താനാകില്ല.
Open to all current students? The roster and questions will be locked.|എല്ലാ വിദ്യാർഥികൾക്കും പരീക്ഷ തുടങ്ങട്ടെ? പട്ടികയും ചോദ്യങ്ങളും പിന്നീട് മാറ്റാനാകില്ല.
Close now? Saved attempts will be submitted. Students who never started will be absent.|അവസാനിപ്പിക്കട്ടെ? സൂക്ഷിച്ച ഉത്തരങ്ങൾ സമർപ്പിക്കും. പരീക്ഷ തുടങ്ങാത്തവർ ഹാജരാകാത്തവരാകും.
Publish results and lock marks?|ഫലം പ്രസിദ്ധീകരിക്കട്ടെ? പിന്നീട് മാർക്ക് മാറ്റാനാകില്ല.
Site owner sign-in for setup|സൈറ്റ് ഉടമയ്ക്കുള്ള ആദ്യ പ്രവേശനം
Check your role, login ID and password.|വിഭാഗം, ഐഡി, പാസ്‌വേഡ് എന്നിവ പരിശോധിക്കുക.
Answers saved|ഉത്തരങ്ങൾ സൂക്ഷിച്ചു
Submitted|സമർപ്പിച്ചു
Schedule saved|സമയം നിശ്ചയിച്ചു
Returned to draft|കരടാക്കി
Marks saved|മാർക്ക് സൂക്ഷിച്ചു
Paper updated|പേപ്പർ പുതുക്കി
Series created|പരമ്പര സൃഷ്ടിച്ചു
Draft saved|കരട് സൂക്ഷിച്ചു
Updated|പുതുക്കി
Password reset|പാസ്‌വേഡ് മാറ്റി
Permission updated|അനുമതി പുതുക്കി
Password changed. Sign in again.|പാസ്‌വേഡ് മാറ്റി. വീണ്ടും ലോഗിൻ ചെയ്യുക.
Account created. Give the student or teacher their login details privately.|അക്കൗണ്ട് സൃഷ്ടിച്ചു. ലോഗിൻ വിവരങ്ങൾ രഹസ്യമായി കൈമാറുക.
Session ended. Please sign in again.|വീണ്ടും ലോഗിൻ ചെയ്യുക.
Connection interrupted. Check your internet and retry.|ഇന്റർനെറ്റ് ബന്ധം പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.
Row|വരി
Duplicate login ID|ആവർത്തിച്ച ഐഡി
Invalid login ID|തെറ്റായ ഐഡി
Enter a name.|പേര് നൽകുക.
Add students first.|ആദ്യം വിദ്യാർഥികളെ ചേർക്കുക.
Finish marking all submissions first.|ആദ്യം എല്ലാ ഉത്തരങ്ങളും പരിശോധിക്കുക.
Select a future opening time and a later closing time.|വരാനിരിക്കുന്ന ആരംഭ സമയവും അതിനു ശേഷമുള്ള അവസാന സമയവും നൽകുക.
Use 8–100 characters for your password.|പാസ്‌വേഡിൽ 8 മുതൽ 100 വരെ അക്ഷരങ്ങൾ വേണം.
Use the .xlsx template with at least one student (max 2 MB).|കുറഞ്ഞത് ഒരു കുട്ടിയുടെ വിവരങ്ങളുള്ള .xlsx മാതൃക ഉപയോഗിക്കുക (പരമാവധി 2 MB).
This paper is closed.|പരീക്ഷ അവസാനിച്ചു.
Time is up or the test has already been submitted.|സമയം കഴിഞ്ഞു അല്ലെങ്കിൽ പരീക്ഷ നേരത്തേ സമർപ്പിച്ചു.`
    .split("\n")
    .map((x) => x.split("|")),
);
export function translate(text, ml) {
  if (!ml || typeof text !== "string") return text;
  const key = text.trim();
  return Object.hasOwn(words, key) ? text.replace(key, words[key]) : text;
}
