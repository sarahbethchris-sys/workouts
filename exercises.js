// id | name | main muscle | also works | gear needed (all of) | kind c=compound i=isolation m=movement s=stretch | movement | first-time weight in lb, 0 = bodyweight | flags | cue
// flags: h weight is per hand, e each side, t timed in seconds, a advanced, k loads knees, s loads shoulders, b loads lower back, z the weight is assistance
const EX = `
sq-goblet|Goblet Squat|quads|glutes,abs|db|c|squat|20|k|Hold one dumbbell at your chest. Sit down between your heels, keep your chest tall, and push the floor away.
sq-back|Back Squat|quads|glutes,hams,lowback|bar,rack|c|squat|45|kb|Bar across your upper back, feet shoulder width. Brace, sit down and back, then drive up through your whole foot.
sq-front|Front Squat|quads|glutes,abs|bar,rack|c|squat|45|kba|Bar on the front of your shoulders with elbows high. Stay upright as you sit straight down.
sq-air|Air Squat|quads|glutes||c|squat|0|k|Feet shoulder width. Sit down as low as is comfortable with heels flat, then stand tall.
sq-hack|Hack Squat|quads|glutes|mach|c|press-leg|50|k|Back flat on the pad. Lower under control and press through your mid-foot without locking hard at the top.
legpress|Leg Press|quads|glutes,hams|mach|c|press-leg|90|k|Feet mid-platform. Lower until your hips are about to tuck, then press without locking your knees.
legpress-m|Machine Leg Press|quads|glutes,hams|mach|c|press-leg|70|k|Seated, feet mid-plate. Press away without locking your knees and return slowly.
legext|Leg Extension|quads||mach|i|knee-ext|30|k|Lift until your legs are straight, pause for a beat, and lower slowly.
split-db|Dumbbell Bulgarian Split Squat|quads|glutes,hams|db,bench|c|lunge|10|hek|Back foot on the bench. Drop straight down and push through the front heel.
lunge-db|Dumbbell Lunge|quads|glutes,hams|db|c|lunge|10|hek|Step forward, lower both knees, and push back to standing. Keep your torso tall.
lunge-rev|Reverse Lunge|quads|glutes,hams||c|lunge|0|e|Step back, lower your back knee towards the floor, and push up through the front heel.
stepup|Dumbbell Step Up|quads|glutes|db,bench|c|lunge|10|hek|Whole foot on the bench. Stand up using the top leg, not a push from the floor.
wallsit|Wall Sit|quads|glutes||i|wallsit|0|tk|Back flat to a wall, knees bent at around a right angle. Breathe and hold.
rdl-db|Dumbbell Romanian Deadlift|hams|glutes,lowback|db|c|hinge|20|hb|Soft knees. Push your hips back with a flat back until your hamstrings stretch, then squeeze up.
rdl-bar|Romanian Deadlift|hams|glutes,lowback|bar|c|hinge|45|b|Bar close to your legs. Hips go back, back stays flat, then stand by driving hips forward.
deadlift|Deadlift|hams|glutes,lowback,upper|bar|c|hinge|65|ba|Bar over mid-foot. Brace, push the floor away, and keep the bar against your legs.
legcurl|Lying Leg Curl|hams||mach|i|knee-flex|30||Hips pressed into the pad. Curl your heels towards you and lower slowly.
legcurl-s|Seated Leg Curl|hams||mach|i|knee-flex|40||Thigh pad snug. Pull your heels under you, pause, and return slowly.
slidercurl|Bridge Walkout|hams|glutes,abs||i|knee-flex|0||From a glute bridge, walk your heels out in small steps, then walk them back with hips up.
goodm|Band Good Morning|hams|glutes,lowback|band|c|hinge|0|b|Band under your feet and behind your neck. Hinge at the hips with a flat back, then stand.
hipth|Barbell Hip Thrust|glutes|hams|bar,bench|c|thrust|65||Upper back on the bench, bar padded across your hips. Drive up until your body is flat and squeeze.
hipth-db|Dumbbell Hip Thrust|glutes|hams|db,bench|c|thrust|30||Upper back on the bench, dumbbell across your hips. Ribs down, squeeze at the top.
bridge|Glute Bridge|glutes|hams||c|thrust|0||On your back with knees bent. Press through your heels and lift until your body is straight.
bridge-1|Single Leg Glute Bridge|glutes|hams||i|thrust|0|te|Same as a glute bridge with one leg lifted. Keep your hips level.
kbswing|Kettlebell Swing|glutes|hams,lowback|kb|c|hinge|25|b|Hike the bell back, then snap your hips forward. Arms only guide it.
kickback-c|Cable Glute Kickback|glutes|hams|cable|i|kick|10|e|Ankle strap on, slight lean. Push your heel back without arching your back.
clam|Banded Clamshell|glutes||band|i|abduct|0|e|On your side with a band above your knees. Open the top knee without rolling back.
abduct|Hip Abduction Machine|glutes||mach|i|abduct|50||Sit tall. Press your knees out, pause, and return slowly.
calf-db|Dumbbell Calf Raise|calves||db|i|calf|15|h|Rise as high as you can on the balls of your feet, pause, and lower fully.
calf|Standing Calf Raise|calves|||i|calf|0||Rise onto the balls of your feet, pause at the top, and lower slowly. Hold a wall for balance.
calf-m|Machine Calf Raise|calves||mach|i|calf|50||Full stretch at the bottom and a pause at the top.
bench|Barbell Bench Press|chest|triceps,shoulders|bar,bench,rack|c|hpress|45|s|Shoulder blades squeezed back. Lower to mid-chest and press up and slightly back.
bench-db|Dumbbell Bench Press|chest|triceps,shoulders|db,bench|c|hpress|15|hs|Elbows about 45 degrees from your sides. Lower with control, then press up together.
incline-db|Incline Dumbbell Bench Press|chest|shoulders,triceps|db,bench|c|ipress|12.5|hs|Bench at a low incline. Lower to the upper chest and press straight up.
chestpress|Machine Chest Press|chest|triceps,shoulders|mach|c|hpress|30||Handles level with mid-chest. Press without shrugging and return slowly.
floorpress|Dumbbell Floor Press|chest|triceps|db|c|hpress|15|h|Lie on the floor. Lower until your upper arms touch lightly, then press.
pushup|Push Up|chest|triceps,shoulders,abs||c|pushup|0|s|Body in one straight line. Lower your chest between your hands and press away.
pushup-i|Incline Push Up|chest|triceps,shoulders||c|pushup|0||Hands on a counter, bench or sofa. The higher your hands, the easier it gets.
fly-db|Dumbbell Fly|chest|shoulders|db,bench|i|fly|7.5|hs|Slight bend in the elbows. Open wide until you feel a stretch, then hug back up.
fly-c|Cable Crossover Fly|chest|shoulders|cable|i|fly|10|h|Small step forward. Bring your hands together in front with soft elbows.
pecdeck|Pec Deck Fly|chest||mach|i|fly|30||Chest tall. Bring the handles together, squeeze, and return slowly.
ohp-db|Dumbbell Shoulder Press|shoulders|triceps|db|c|vpress|10|hs|Dumbbells at your ears. Press overhead without leaning back.
ohp|Barbell Shoulder Press|shoulders|triceps,abs|bar,rack|c|vpress|45|sb|Bar at your collarbone. Brace, press up, and bring your head through at the top.
ohp-m|Machine Shoulder Press|shoulders|triceps|mach|c|vpress|20|s|Back on the pad. Press up smoothly and stop just short of locking.
pike|Pike Push Up|shoulders|triceps||c|vpress|0|sa|Hips high in an upside-down V. Lower the top of your head towards the floor.
latraise|Dumbbell Lateral Raise|shoulders||db|i|lraise|5|h|Raise to shoulder height leading with your elbows. Lower slowly.
latraise-c|Cable Lateral Raise|shoulders||cable|i|lraise|5|e|Cable behind you. Lift out to shoulder height without swinging.
latraise-b|Band Lateral Raise|shoulders||band|i|lraise|0||Stand on the band. Raise to shoulder height and resist on the way down.
frontraise|Dumbbell Front Raise|shoulders||db|i|fraise|5|hs|Lift to shoulder height with straight arms and no swing.
plank-tap|Plank Shoulder Taps|shoulders|abs||i|taps|0||From a high plank, tap the opposite shoulder. Keep your hips still.
row-db|Dumbbell Row|back|biceps,upper|db|c|row|15|e|One hand supported. Pull the dumbbell to your hip and lower all the way.
row-bar|Bent Over Barbell Row|back|biceps,upper,lowback|bar|c|row|45|b|Hinge with a flat back. Pull the bar to your belly button.
row-c|Seated Cable Row|back|biceps,upper|cable|c|row|40||Sit tall. Pull to your waist and squeeze your shoulder blades.
row-m|Machine Row|back|biceps,upper|mach|c|row|40||Chest on the pad. Pull your elbows back, then return fully.
row-b|Band Row|back|biceps,upper|band|c|row|0||Band around something sturdy. Pull to your ribs and squeeze.
pulldown|Lat Pulldown|back|biceps|cable|c|vpull|40||Hands just past shoulder width. Pull the bar to your upper chest, elbows down.
pullup|Pull Up|back|biceps,upper|pull|c|vpull|0|a|Start from a full hang. Pull your chest towards the bar and lower slowly.
chinup|Chin Up|back|biceps|pull|c|vpull|0|a|Palms facing you. Pull up until your chin clears the bar.
negpull|Slow Pull Up Lower|back|biceps|pull|c|vpull|0||Step up to the top position, then lower yourself as slowly as you can.
pullover|Dumbbell Pullover|back|chest|db,bench|i|pullover|15|s|Arms nearly straight. Reach the dumbbell back until you feel a stretch, then pull it over.
swimpull|Prone Lat Pull|back|upper,lowback||i|pronepull|0||Face down, arms long, chest slightly lifted. Pull your elbows to your ribs, squeeze, and reach out again.
snowangel|Reverse Snow Angel|upper|shoulders,lowback||i|angel|0||Face down. Sweep your arms from your hips to overhead without letting them touch the floor.
towelcurl|Towel Curl|biceps|forearms||i|curl|0|e|Loop a towel under one foot. Curl the towel up while your leg pushes back against it.
superman|Superman|lowback|glutes,upper||i|backext|0||Face down. Lift your arms, chest and legs a little, pause, and lower.
birddog|Bird Dog|lowback|abs,glutes||i|birddog|0|e|On hands and knees. Reach opposite arm and leg long without twisting.
backext|Back Extension|lowback|glutes,hams|mach|i|backext|0||Hinge over the pad and come up until your body is straight, no further.
facepull|Cable Face Pull|upper|shoulders|cable|i|rear|15||Rope at face height. Pull towards your eyes and turn your knuckles up.
reardelt|Dumbbell Rear Delt Raise|upper|shoulders|db|i|rear|5|h|Hinge forward. Open your arms wide and squeeze your shoulder blades.
shrug|Dumbbell Shrug|upper||db|i|shrug|20|h|Lift your shoulders straight up, pause, and lower slowly.
pullapart|Band Pull Apart|upper|shoulders|band|i|rear|0||Hold the band at chest height and pull it apart until it touches your chest.
ytw|Prone Y Raise|upper|shoulders,lowback||i|rear|0||Face down with arms in a Y. Lift your thumbs towards the ceiling and pause.
curl-db|Dumbbell Bicep Curl|biceps||db|i|curl|10|h|Elbows pinned to your sides. Curl up, squeeze, and lower slowly.
hammer|Hammer Curl|biceps|forearms|db|i|curl|10|h|Palms face each other. Curl without swinging.
curl-bar|Barbell Curl|biceps|forearms|bar|i|curl|45|a|Stand tall, elbows still, and curl the bar to your chest.
curl-c|Cable Bicep Curl|biceps|forearms|cable|i|curl|20||Step back slightly. Curl and keep the tension on the way down.
curl-b|Band Bicep Curl|biceps||band|i|curl|0||Stand on the band and curl. Resist it all the way down.
triext|Dumbbell Tricep Extension|triceps||db|i|triext|10|s|One dumbbell overhead in both hands. Bend at the elbows, then straighten.
skull|Dumbbell Skullcrusher|triceps||db,bench|i|triext|7.5|h|Upper arms still. Lower the dumbbells beside your head, then straighten.
pushdown|Cable Tricep Pushdown|triceps||cable|i|pushdown|20||Elbows at your sides. Press down until straight and return slowly.
kick-db|Dumbbell Kickback|triceps||db|i|pushdown|5|h|Hinge forward, elbows high. Straighten your arms behind you.
dip-b|Bench Dip|triceps|chest,shoulders|bench|c|dip|0|s|Hands on the bench edge. Lower a comfortable distance and press up.
pushup-c|Close Grip Push Up|triceps|chest,shoulders||c|pushup|0||Hands under your chest, elbows close. Drop to your knees any time.
plank|Plank|abs|shoulders||i|plank|0|t|Elbows under shoulders. Squeeze your glutes and keep a straight line.
sideplank|Side Plank|abs|shoulders||i|plank-s|0|te|Elbow under your shoulder. Lift your hips and hold.
deadbug|Dead Bug|abs|||i|bug|0|e|On your back. Lower opposite arm and leg while your lower back stays on the floor.
crunch|Crunch|abs|||i|crunch|0||Curl your ribs towards your hips. Keep your neck relaxed.
bicycle|Bicycle Crunch|abs|||i|crunch|0|e|Slowly bring your elbow towards the opposite knee and extend the other leg.
legraise|Leg Raise|abs|||i|lraise-leg|0|b|Lower your legs only as far as your back stays flat.
crunch-c|Cable Crunch|abs||cable|i|crunch|30|b|Kneel facing the cable. Curl down by rounding through your middle.
twist|Russian Twist|abs||db|i|twist|10|be|Lean back slightly and turn your ribs from side to side.
mtn|Mountain Climber|abs|shoulders,quads||i|climb|0|e|High plank. Drive your knees in one at a time at a steady pace.
pallof|Pallof Press|abs||cable|i|antirot|10|e|Stand side-on to the cable. Press straight out and don't let it turn you.
kneeraise|Hanging Knee Raise|abs|forearms|pull|i|lraise-leg|0|a|Hang from the bar. Curl your knees up without swinging.
carry|Farmer's Carry|forearms|upper,abs|db|i|carry|25|ht|Heavy dumbbells at your sides. Walk tall with small steps.
sq-db|Dumbbell Squat|quads|glutes,hams|db|c|squat|15|hk|Dumbbells at your sides. Sit down between your heels with your chest tall, then stand.
sq-kbsumo|Kettlebell Sumo Squat|quads|glutes,hams|kb|c|squat|20|k|Wide stance, toes out, bell hanging between your legs. Sit straight down and push the floor apart.
sq-dbsumo|Dumbbell Sumo Squat|quads|glutes,hams|db|c|squat|10|hk|Wide stance, toes out. Sit straight down, knees over toes, then stand tall.
thruster|Dumbbell Squat To Shoulder Press|quads|shoulders,glutes,triceps|db|c|squat|7.5|hks|Dumbbells at your shoulders. Squat, then use the drive up to press overhead.
sq-jump|Jump Squat|quads|glutes,calves||c|jump|0|ka|Squat, jump, and land softly with bent knees before the next one.
tuckjump|Tuck Jump|quads|abs,calves||c|jump|0|ka|Jump and bring your knees up. Land quietly and reset each time.
sq-kneel|Kneeling Squat|glutes|quads|mach|c|squat|40|k|Kneel on a pad. Sit your hips back to your heels, then drive them forward.
curtsy|Curtsy Lunge|glutes|quads||c|lunge|0|ek|Step one leg behind and across the other. Lower with your hips square, then return.
curtsy-db|Dumbbell Curtsy Lunge|glutes|quads|db|c|lunge|10|hek|Step one leg behind and across the other, dumbbells at your sides. Keep your hips square.
bound|Lateral Bound|glutes|quads,calves||c|jump|0|eka|Push off one leg and land softly on the other, side to side.
burpee|Burpee|quads|chest,abs,shoulders||c|burpee|0|ksa|Hands down, step or jump back to a plank, come back in, and stand or jump up.
bridge-db|Dumbbell Glute Bridge Hold|glutes|hams|db|i|thrust|10|t|Dumbbell across your hips. Lift until your body is straight and hold.
bridge-alt|Banded Glute Bridge with Alternating Leg Raise|glutes|hams,abs|band|i|thrust|0|e|Band above your knees, hips up. Lift one foot at a time without letting your hips drop.
hipth-bw|Hip Thrust|glutes|hams||c|thrust|0||Upper back on a bench or sofa. Drive your hips up until your body is flat and squeeze.
hipth-1|Single Leg Hip Thrust|glutes|hams|db,bench|c|thrust|10|e|Upper back on the bench, one foot planted, dumbbell on that hip. Keep your hips level.
kick-1|Single Leg Kickback|glutes|hams||i|kick|0|e|On hands and knees. Push one heel towards the ceiling without arching your back.
sidestep|Loop Band Side Step|glutes||band|i|abduct|0|e|Band around your legs, knees soft. Step sideways and keep tension the whole way.
rdl-1|Single Leg Romanian Deadlift|hams|glutes,lowback|db|c|hinge|10|heb|Hinge on one leg as the other reaches back. Keep your hips square and your back flat.
goodm-db|Dumbbell Good Morning|hams|glutes,lowback|db|c|hinge|15|b|Hold a dumbbell at your chest. Push your hips back with a flat back, then stand.
snatch-db|Dumbbell Hang Snatch|shoulders|glutes,hams,upper|db|c|power|10|hsba|From a hinge, snap your hips and guide the dumbbells overhead in one move.
calf-db2|Standing Dumbbell Calf Raise|calves||db|i|calf|15|h|Rise onto the balls of your feet, pause, and lower all the way.
pushup-k|Push Up on Knees|chest|triceps,shoulders||c|pushup|0||Knees down, straight line from head to knees. Lower your chest between your hands.
dogpush|Downward Dog Push Up|shoulders|triceps,chest||c|vpress|0|s|Hips high. Lower your head towards the floor and press back up to the V.
pushup-t|Tricep Push Up|triceps|chest,shoulders||c|pushup|0|s|Hands under your shoulders, elbows brushing your ribs. Lower and press.
arnold|Arnold Dumbbell Press|shoulders|triceps|db|c|vpress|10|hs|Start palms facing you. Turn them outward as you press overhead.
ohp-stand|Standing Dumbbell Shoulder Press|shoulders|triceps,abs|db|c|vpress|7.5|hs|Feet planted, ribs down. Press overhead without leaning back.
row-bent|Dumbbell Bent Over Row|back|biceps,upper,lowback|db|c|row|10|hb|Hinge with a flat back. Pull both dumbbells to your hips.
row-dog|Bird Dog Rows|back|abs,glutes|db|c|row|10|e|On hands and knees with one leg long. Row the opposite arm without twisting.
pullup-a|Assisted Pull Up|back|biceps|mach|c|vpull|80|z|The weight is the help you get, so lower is harder. Pull your chest up and lower slowly.
dip-a|Assisted Dip|triceps|chest,shoulders|mach|c|dip|60|zs|The weight is the help you get, so lower is harder. Lower a comfortable distance and press.
dip|Dip|triceps|chest,shoulders|pull|c|dip|0|sa|Support yourself on bars. Lower until your elbows reach about a right angle, then press.
cobra|Cobra Triceps Extension|triceps|shoulders||i|triext|0||Face down on your forearms. Press through your palms to straighten your arms, then lower slowly.
triext-1|Single Arm Dumbbell Tricep Extension|triceps||db|i|triext|7.5|es|Dumbbell overhead in one hand. Bend at the elbow, then straighten.
curl-m|Machine Bicep Curl|biceps||mach|i|curl|15||Upper arms on the pad. Curl up, squeeze, and lower slowly.
curl-seat|Seated Dumbbell Curl|biceps||db,bench|i|curl|10|h|Sit tall, arms long. Curl without rocking.
curl-x|Cross Body Hammer Curls|biceps|forearms|db|i|curl|10|h|Palms in. Curl each dumbbell across towards the opposite shoulder.
revfly|Dumbbell Bent Over Reverse Fly|upper|shoulders|db|i|rear|5|h|Hinge forward with a flat back. Open your arms wide and squeeze your shoulder blades.
prone-t|Prone T's|upper|shoulders||i|rear|0||Face down, arms out in a T. Lift your thumbs towards the ceiling and pause.
prone-w|Prone W's|upper|shoulders||i|rear|0||Face down, elbows bent in a W. Lift and squeeze your shoulder blades.
backext-s|Seated Back Extension|lowback||mach|i|backext|50||Pad across your upper back. Lean back slowly until you are straight, no further.
superman-db|Dumbbell Superman|lowback|glutes,shoulders|db|i|backext|1|h|Face down with very light dumbbells. Lift arms, chest and legs a little, then lower.
superman-mb|Medicine Ball Superman|lowback|glutes,upper|ball|i|backext|6||Face down holding the ball. Lift arms, chest and legs a little, then lower.
catcow|Cat Cow|lowback|abs||m|mobility|0||On hands and knees. Slowly round your back, then let it arch.
crunch-m|Ab Crunch Machine|abs||mach|i|crunch|25||Curl your ribs towards your hips using your middle, not your arms.
crunch-ball|Exercise Ball Crunch|abs||ball|i|crunch|0||Lower back on the ball. Curl up a short way and lower with control.
crunch-ob|Oblique Crunch|abs|||i|crunch|0|e|Curl one shoulder towards the opposite knee, then lower.
crunch-mb|Medicine Ball Leg Crunch|abs||ball|i|crunch|6||Hold the ball between your hands and curl your ribs and knees together.
situp-mb|Medicine Ball Overhead Sit Up|abs|shoulders|ball|i|crunch|6||Ball overhead. Sit up smoothly and reach tall, then roll down.
twist-mb|Medicine Ball Russian Twist|abs||ball|i|twist|6|be|Lean back slightly and turn your ribs from side to side with the ball.
scissor|Scissor Kick|abs|||i|lraise-leg|0|eb|Lower back pressed down. Alternate your legs up and down in small kicks.
scissor-x|Scissor Crossover Kick|abs|||i|lraise-leg|0|eb|Lower back pressed down. Cross your legs over and under each other.
pullin|Leg Pull-In|abs|||i|lraise-leg|0||Lean back on your hands. Draw your knees to your chest, then extend.
kneeraise-v|Vertical Knee Raise|abs||mach|i|lraise-leg|0||Forearms on the pads. Curl your knees up without swinging.
plank-pull|Plank With Dumbbell Pull Through|abs|shoulders|db|i|plank|10|e|High plank. Drag the dumbbell from one side to the other with your hips still.
inchworm|Inchworm|abs|hams,shoulders||i|walkout|0||Fold down, walk your hands to a plank, then walk your feet in.
walkout|Walkout|abs|shoulders,hams||i|walkout|0||Fold down, walk your hands out to a plank, then walk them back and stand.
bearcrawl|Bear Crawl|abs|shoulders,quads||i|climb|0||Knees hovering just off the floor. Crawl forward with opposite hand and foot.
cardio-run|Running - Treadmill|||mach|i|cardio|0|t|Easy pace to warm up, or steady to finish.
cardio-ell|Elliptical|||mach|i|cardio|0|t|Smooth, steady pace.
cardio-row|Rowing|||mach|i|cardio|0|t|Push with your legs first, then lean back and pull.
cardio-bike|Cycling|||mach|i|cardio|0|t|Smooth, steady pace.
cardio-air|Air Bike|||mach|i|cardio|0|t|Push and pull the handles while you pedal.
band-sq|Band Squat|quads|glutes|band|c|squat|0|k|Stand on the band and hold it at your shoulders. Sit down between your heels, then stand against the pull.
band-press|Band Chest Press|chest|triceps,shoulders|band|c|hpress|0||Band around your upper back, ends in your hands. Press straight out and return slowly.
band-ohp|Band Shoulder Press|shoulders|triceps|band|c|vpress|0|s|Stand on the band with hands at your shoulders. Press up without leaning back.
band-tri|Band Tricep Extension|triceps||band|i|triext|0||Hold one end behind your back and the other overhead. Straighten your top arm, then lower slowly.
band-lat|Band Straight Arm Pulldown|back|triceps|band|i|pullover|0||Anchor the band up high. With long arms, pull down to your thighs and squeeze.
band-chop|Band Wood Chop|abs|shoulders|band|i|antirot|0|e|Anchor the band to one side. Turn through your ribs and pull it across your body.
mv-march|High Knee March|quads|abs||m|march|0|t|March on the spot, knees to hip height, arms swinging.
mv-jack|Step Jacks|calves|shoulders||m|jack|0|t|Step side to side as your arms sweep overhead. Jump it if you want more.
mv-circles|Arm Circles|shoulders|upper||m|arms|0|t|Big slow circles, half forwards and half backwards.
mv-worldgreat|Lunge and Reach|hams|quads,upper||m|lunge|0|e|Step into a long lunge, hand down, and open your other arm to the ceiling.
mv-hipcircle|Hip Circles|glutes|quads||m|hips|0|e|Stand tall and draw slow, wide circles with one knee. Hold a wall if you like.
mv-legswing|Leg Swings|hams|quads||m|swing|0|e|Hold a wall and swing one leg easily forward and back.
mv-thread|Thread the Needle|upper|shoulders||m|twist|0|e|On hands and knees. Slide one arm under your body, then open it to the ceiling.
mv-flow|Down Dog to Plank|shoulders|hams,abs||m|flow|0||Move between downward dog and a high plank, breathing out as you press back.
mv-deepsq|Deep Squat Rock|quads|glutes,calves||m|squat|0|tk|Settle into a deep squat, hold something if needed, and rock gently side to side.
mv-9090|Seated Hip Switches|glutes|quads||m|hips|0||Sit with knees bent and wide. Drop both knees to one side, then the other.
mv-dance|Dance Break|calves|quads,abs||m|dance|0|t|Put a song on and move however you like.
mv-roll|Roll Down|lowback|hams||m|spine|0||From standing, roll down one bone at a time, hang for a breath, and roll back up.
st-ham|Lying Hamstring Stretch|hams|||s|st-ham|0|te|On your back, one leg up. Hold behind your thigh or use a band, and ease it towards you.
st-fold|Seated Forward Fold|hams|lowback||s|st-ham|0|t|Legs long. Fold from your hips and let your head hang.
st-quad|Standing Quad Stretch|quads|||s|st-quad|0|te|Hold one foot behind you, knees together, hips forward. Use a wall for balance.
st-hipflex|Kneeling Hip Flexor Stretch|quads|glutes||s|st-hip|0|tek|Half kneeling. Tuck your hips under and shift forward until the front of your hip stretches.
st-fig4|Figure Four Stretch|glutes|||s|st-glute|0|te|On your back, ankle over the opposite knee. Draw both legs towards you.
st-pigeon|Pigeon Stretch|glutes|quads||s|st-glute|0|tek|Front shin across, back leg long. Fold forward as far as feels good.
st-butterfly|Butterfly Stretch|glutes|||s|st-groin|0|t|Soles of your feet together. Sit tall and let your knees drop.
st-calf|Wall Calf Stretch|calves|||s|st-calf|0|te|Hands on a wall, back heel down and leg straight. Lean in.
st-chest|Doorway Chest Stretch|chest|shoulders||s|st-chest|0|t|Forearms on the door frame. Step through gently until your chest opens.
st-cross|Cross Body Shoulder Stretch|shoulders|upper||s|st-shoulder|0|te|Draw one arm across your chest and keep the shoulder low.
st-tri|Overhead Tricep Stretch|triceps|back||s|st-tri|0|te|Hand down your back, elbow to the ceiling. Ease it back with your other hand.
st-bi|Wall Bicep Stretch|biceps|chest||s|st-bi|0|te|Palm flat on a wall behind you, arm long. Turn slowly away from it.
st-child|Child's Pose|back|lowback,shoulders||s|st-back|0|t|Knees wide, hips to heels, arms long. Breathe into your back.
st-side|Standing Side Bend|back|abs||s|st-side|0|te|One arm overhead. Lean away and feel the whole side lengthen.
st-twist|Lying Spinal Twist|lowback|glutes||s|st-twist|0|te|On your back, drop both knees to one side and look the other way.
st-cobra|Cobra Stretch|abs|||s|st-front|0|tb|Face down, hands under your shoulders. Lift your chest gently and keep your hips down.
st-neck|Neck and Shoulder Release|upper|||s|st-neck|0|te|Drop one ear towards your shoulder and let the opposite arm hang heavy.
ba-plie|Plié Pulses|quads|glutes,calves||m|barre|0|tk|Heels together, toes apart. Bend your knees a little and pulse an inch up and down, tall through your back.
ba-second|Wide Second Plié|glutes|quads||m|barre|0|tk|Feet wide, toes out. Sink down, hold, and add tiny pulses at the bottom.
ba-releve|Relevé Rises|calves|quads||m|barre|0|t|Hand on a counter. Rise high onto the balls of your feet, pause, and lower slowly.
ba-pliereleve|Plié to Relevé|calves|quads,glutes||m|barre|0|tk|Bend your knees, lift your heels, straighten your legs, then lower. Make it one smooth loop.
ba-arabesque|Arabesque Lifts|glutes|hams,lowback||m|barre|0|te|Hands on a counter, slight lean. Float one long leg behind you and lift it an inch at a time.
ba-side|Standing Side Leg Lifts|glutes|abs||m|barre|0|te|Hand on a counter. Lift one long leg out to the side in small, slow lifts without leaning.
ba-attitude|Attitude Lifts|glutes|hams||m|barre|0|te|Hands on a counter, one leg behind you with a bent knee. Press the knee up in little pulses.
ba-tendu|Tendu Sweeps|quads|calves,glutes||m|barre|0|te|Slide one pointed foot front, side and back along the floor, standing tall on the other leg.
ba-chair|Chair Pose Heel Lifts|quads|calves||m|barre|0|tk|Sit back as if into a chair. Hold there and lift one heel, then the other.
ba-arms|Barre Arm Pulses|shoulders|upper,triceps||m|barre|0|t|Arms out at shoulder height, palms up. Pulse up an inch at a time and keep your shoulders low.
ba-port|Port de Bras|upper|shoulders,back||m|barre|0|t|Sweep your arms low, forward, overhead and open. Breathe with each sweep.
ba-tuck|Standing Tuck Pulses|abs|glutes||m|barre|0|t|Soft knees, hands on a counter. Tuck your hips under and release, small and slow.
`.trim().split('\n').map(l => {
  const [id, n, p, s, g, k, mv, w, f, cue] = l.split('|');
  return { id, n, p, s: s ? s.split(',') : [], g: g ? g.split(',') : [], k, mv, w: +w, f, cue };
});
