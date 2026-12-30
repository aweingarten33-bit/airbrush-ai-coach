import type { HostLine } from "@/lib/studio";

/**
 * What Maya, David and Rose say on each page, written ahead of time from that page only and recorded with Kokoro.
 * Change a line here and it needs recording again: see tools/record-voices.md.
 */
const talk = (text: string): HostLine[] =>
  text
    .trim()
    .split(/\n+/)
    .map((l) => ({
      speaker: l.startsWith("M:") ? "Maya" : l.startsWith("R:") ? "Rose" : "David",
      text: l.slice(2).trim(),
    }));

export const NOTICE: HostLine[] = talk(`
M: Hi, I'm Maya, and I'm here with David and Rose. We're AI voices, working from the pages on this site. Tap Join any time to stop us and talk.
`);

export const SCRIPTS: Record<string, HostLine[]> = {
  "guide:talc-and-mesothelioma": talk(`
M: Let's start at the beginning. How could a powder made for babies have anything to do with cancer?
D: It starts in the ground. Talc is a soft mineral, and it's sometimes found near asbestos. When the two come up together, asbestos fibers can end up in the talc.
M: And asbestos is the part that matters here.
D: It is. Doctors agree that asbestos causes mesothelioma, a rare cancer of the thin lining around the lungs or the belly. It's the main known cause.
R: So does every talcum powder have asbestos in it?
D: No. Some talc is contaminated and some isn't. And you can't see it or smell it. Only a laboratory can tell.
M: How sure are scientists that cosmetic powder has made people ill in this way?
D: Here's the honest answer. That asbestos causes this cancer is settled. How often asbestos in cosmetic talc has caused it is still argued over.
R: A lot of people listening will be thinking about a tin that sat in the bathroom forty years ago.
D: And that can still matter. Mesothelioma usually shows up twenty to fifty years after the exposure. Most people who breathe in some asbestos never get this cancer. But tell your doctor about old habits, not only recent ones.
M: Is there anything worth doing today?
D: Three small things. Write down the brands you remember, and roughly how long you used them. Tell your doctor about it. And if you still have an old container, keep it, and leave it closed. Keep any photographs too.
R: And if you have none of that, please don't worry. What you remember counts too.
`),
  "guide:the-evidence": talk(`
M: People say talc is dangerous. Other people say it's perfectly safe. Who should you believe?
D: It helps to notice that there are three kinds of statement mixed together. What health agencies have concluded. What regulators found when they tested products. And what juries decided.
M: And those aren't the same thing.
D: Not at all. Start with health agencies. The World Health Organization's cancer agency says talc that contains asbestos causes cancer in people. In 2024 it rated talc itself as probably causing cancer. That came from studies of ovarian cancer, animals and cells, not from mesothelioma.
R: What about testing?
D: In 2019 the Food and Drug Administration found asbestos in nine of fifty two products. In 2021, 2022 and 2023 it found none. It also proposed a rule on how companies should test. In late 2025 it withdrew that proposal, and said it needed more thought.
M: And juries?
D: A jury looks at one person. Their illness, what they used, and what the companies knew. A big award tells you that jury was persuaded. It doesn't settle the science, and judges often change the number afterwards.
R: So where does that leave cosmetic talc and mesothelioma?
D: Still disputed. Studies of patients support a link in some people. Small studies of cosmetic talc miners found no more cases than expected. A study of New York industrial talc workers did find more, and other scientists dispute it. You deserve to hear all of that.
M: I like that. No one here is going to tell you it's simpler than it is.
`),
  "guide:symptoms-and-diagnosis": talk(`
M: If you're listening to this because something doesn't feel right, take a breath. We'll go slowly.
D: The first thing to know is that these symptoms usually have a more common cause. They're a reason to see a doctor, not a diagnosis.
M: What are they?
D: When the lining of the lungs is involved, people often notice shortness of breath, chest pain, a cough that won't go away, tiredness, or losing weight without trying. When it's the belly, it's more often pain, swelling, or changes in appetite. And if you suddenly can't catch your breath, or you have severe chest pain, call nine one one.
R: What should somebody tell their doctor?
D: Mention any powders or cosmetics you used regularly. The brand names, how often, and for how many years. And any asbestos at work or at home. It's easy to leave out, because it was so long ago.
M: Then what happens?
D: Usually pictures first. A chest X-ray or a C T scan. If there's fluid, they may test some of it. But to be sure, you usually need a biopsy, where a small piece of tissue is looked at under a microscope. And if the fluid test is clear, that doesn't rule it out. Ask what comes next.
R: And if the answer is yes?
M: Then you'll have questions of your own to ask.
D: Ask which cell type it is. Ask what stage, and what that means for treatment. Ask for copies of your scans and your pathology report. And ask whether to see a mesothelioma specialist.
R: Won't the doctor mind if I want a second opinion?
D: No. This is a rare cancer, so it's a normal thing to ask. A good doctor will support it.
M: And you don't have to sort everything out in one day. Bring somebody with you, write things down, and ask people to say it again in plain words, as often as you need.
`),
  "guide:pleural-mesothelioma": talk(`
M: Pleural mesothelioma. It's a hard thing to say, and a harder thing to hear. What does it mean?
D: The pleura is the thin lining around your lungs and inside your chest wall. Pleural mesothelioma starts there. It's the most common form.
R: So it isn't lung cancer?
D: No. People mix them up all the time. It begins in the lining around the lung, not in the lung itself.
M: What do people notice first?
D: Often it's breathlessness. Fluid can collect around the lung, and that's what sends many people to a doctor. There can also be pain in the chest or under the ribs, a cough that stays, tiredness, or weight loss.
R: And how do doctors find out for certain?
D: A chest X-ray or a C T scan usually comes first. They may test the fluid. Then a biopsy of the lining is usually needed to be sure.
M: Where can someone read more, from people who aren't selling anything?
D: The National Cancer Institute has free patient information on the tests, and on treatment by stage. It's linked at the bottom of this page.
`),
  "guide:peritoneal-mesothelioma": talk(`
M: This one is about the form that starts in the belly. David, what's different about it?
D: It begins in the peritoneum, which is the lining of your abdomen and the organs inside it. It's less common than the kind around the lungs.
R: I've read that it can take longer to find.
D: It can. The signs are vague. Belly pain or swelling, feeling full, changes in appetite or bowel habits, losing weight. A lot of ordinary things cause those.
M: So how is it confirmed?
D: Pictures of the abdomen, a test of any fluid, and a biopsy.
R: Is it treated the same way as the kind in the chest?
D: No. For some people the main treatment is surgery, followed right away by heated chemotherapy placed in the belly. Not everyone is fit for it, and few hospitals do it often.
M: So that's the question to take with you. How often does this team treat peritoneal mesothelioma, and am I a candidate?
`),
  "guide:treatment": talk(`
M: Let's talk about treatment. Not to tell you what to choose, but so the words aren't strangers when you hear them.
D: Usually a whole team plans it. A cancer doctor, a surgeon, a radiation doctor, and someone from palliative care. Because this cancer is rare, it's reasonable to ask for a center that treats it regularly.
M: What might they talk about?
D: For the chest form, most people start with medicine. That can be immunotherapy, which helps your immune system recognize the cancer, or chemotherapy, or both together. The names of the drugs are on this page, so you can ask about them.
R: What about surgery?
D: That advice has changed. In a big trial in 2024, people who had major surgery plus chemotherapy did not live as long as people who had chemotherapy alone. The national guideline still allows it for a small, carefully chosen group. If it's suggested to you, get the opinion of a center that does it often. The belly form is different, and surgery can be the main treatment there.
M: Is there anything else worth asking for?
D: Yes. Genetic testing. National guidelines say everyone with mesothelioma should be offered it. The answer can matter to your children, and your brothers and sisters. Ask to see a genetic counselor before the test.
M: What about clinical trials?
D: Those study newer treatments. This page lists trials that are recruiting, from the government's own registry. Your doctor can tell you if one is a fit.
R: I want to stop on palliative care, because it frightens people.
D: It does, and it shouldn't. It means easing pain, breathlessness and stress. You can have it at any stage, at the same time as other treatment. Asking for it early isn't giving up.
M: And you can ask for it at any time.
`),
  "guide:legal-rights": talk(`
M: Before we start, you should know that a law firm pays for this site. If you send us your story here, it goes to that firm. So listen with that in mind.
D: And you're free to talk to any lawyer you choose, or to none.
M: So who can bring a claim?
D: If you're ill, it's called a personal injury claim. If someone in your family has died, it may be a wrongful death claim.
R: People always ask about deadlines.
D: They should. Every state has a limit. Often it's two or three years, but in some states, like California, it's only one. The clock often starts at diagnosis, and in some states it can start earlier. A family's own deadline can even start before their loved one dies. So it helps to ask early. Only a lawyer can tell you which date applies to you.
M: And the cost?
D: These cases are commonly done on what's called a contingency fee. The lawyer takes a share of any money recovered, and no fee if there isn't any. Ask how the other costs of the case are handled.
M: What would somebody need to have ready?
D: The diagnosis, and when it was made. What you used, how often, and for how long. And any jobs that may have involved asbestos.
R: What if the bottles went in the trash thirty years ago?
D: That's normal. What you remember is commonly used as evidence. It isn't enough alone. Experts usually have to show that the powder held asbestos, and that you breathed in enough of it. But you don't need any of that just to ask.
`),
  "guide:lawsuits": talk(`
M: There's a lot of news about talc lawsuits, and it can be hard to follow. Let's untangle it.
D: Start here. There are two different illnesses in these cases, mesothelioma and ovarian cancer. They're mostly handled separately.
M: That matters for the big settlement in the headlines, doesn't it?
D: It does. In July 2026, Johnson and Johnson proposed five and a half billion dollars to settle ovarian cancer claims. It does not cover mesothelioma. And it only goes ahead if law firms with ninety five percent of those claims sign on. In October, press reports put it at about eighty seven percent. We found no word that it has reached ninety five.
R: So if you have mesothelioma, that isn't your settlement.
D: Right. Those cases are separate, and they're still going on.
M: What about the giant verdicts?
D: Look at what happened next. In Los Angeles, a jury awarded nine hundred and sixty six million dollars. The judge later struck nine hundred and fifty million of it. Sixteen million stands, and both sides said they would appeal.
R: And the one in Baltimore?
D: About one and a half billion dollars, in December 2025. A year later, the judge ordered a new trial on almost all of the money.
M: So the number on the news is rarely the end of the story.
D: That's why this site keeps a page called the Talc Record. It shows where each one stands today, including the ones the companies won. There were several of those in 2026.
R: So what is a case worth?
D: Nobody can honestly tell you that from a website. It depends on the diagnosis, the products, the evidence, and the state.
`),
  "guide:family-support": talk(`
M: This one is for the husbands and wives, the sons and daughters, and the friends. The people who became caregivers overnight.
D: You might feel you have to become an expert by Friday. You don't. Start with the next appointment, and the next question.
M: What really helps?
D: Go to appointments together, and be the one who takes notes. Keep one folder for scans, reports and bills. And write questions down when they come to you, because they will vanish the moment the doctor walks in.
R: And what about just talking to each other?
D: People cope differently. Some want every detail. Some want quiet company. You can ask, what would help today? That's often kinder than guessing.
R: And it's all right to say that you're frightened too.
D: You may also be the one who remembers which powder was in the bathroom cabinet. If it comes back to you, write it down. It can matter to the doctors.
M: What about the person doing all this caring?
D: It's tiring work. Say yes when somebody offers help. Keep your own doctor's appointments. And ask the care team about palliative care and a social worker. They're there for families too, not only for patients.
R: You're doing something hard. You don't have to do it perfectly.
`),
  "guide:free-resources": talk(`
M: Where can you go for good information that costs nothing and asks nothing of you?
D: Two places first. The American Cancer Society and the National Cancer Institute. Both explain asbestos and mesothelioma in plain language. The American Cancer Society also has a page on talc. Neither is selling anything.
M: Good to read before a doctor's appointment.
D: Then there are the public records. The Food and Drug Administration publishes the results of its talc testing. And the federal court in New Jersey publishes its orders and its schedule for the Johnson and Johnson talc cases.
R: Do people need to sign up for any of this?
M: No. No email, nothing to sign. All of it is linked on this page.
M: And since we're talking about who's selling what?
D: A lawyer sponsors this site. The name is at the bottom of every page, and the About page explains how it's funded. Everything here is free, whether or not you ever contact anyone.
`),
  "guide:never-worked-with-asbestos": talk(`
M: This is for everyone who heard the word mesothelioma and thought, but I never worked with asbestos.
D: You're not alone. Many people with this illness never had that kind of job.
R: Then how does it happen?
D: Sometimes it came home on somebody else's clothes. Living with a person who worked around asbestos raises the risk.
R: And powders?
D: Some talc has held asbestos. How often that has caused this cancer is still argued over. It can also be dust from damaged material in an older building, or living near a mine.
M: What if none of that fits?
D: That happens too. The National Cancer Institute says it can develop in people with no known risk factor at all. So not knowing isn't a failure to remember.
R: Is it something in the family?
D: For some people, partly. Some inherit a gene change that raises the risk. Everyone with mesothelioma should be offered genetic testing, so ask about it. It can matter to your children, and your brothers and sisters. A genetic counselor can talk it through with you before the test.
M: And smoking?
D: Smoking causes lung cancer. It doesn't appear to raise the risk of mesothelioma.
M: So how do you think back over a whole life?
D: Five places, one at a time. Jobs. People you lived with. Homes. Schools. And the products you used often.
R: And only write down what you truly remember. A blank is all right.
`),
  "record:": talk(`
M: This is the Talc Record. It's a list of the big talc cases, and what happened to each one afterwards. We're speaking at the end of December 2026, and the page itself keeps updating, so check it for anything newer.
D: Here's why it exists. A verdict makes the news. The day a judge cuts it usually doesn't.
M: Give me the biggest one.
D: Baltimore, December 2025. About one and a half billion dollars. A year later, the judge ordered a new trial on nearly all of the money. An award of five point eight million, and the finding of fault, still stand.
M: And the first mesothelioma verdict against Johnson and Johnson?
D: The first jury award was in New Jersey, in 2018. A hundred and seventeen million dollars. An appeals court threw it out in 2021. It said two experts should not have been allowed to testify the way they did.
R: Do any of them hold up?
D: Yes. In Chicago, a forty five million dollar verdict was upheld by an appeals court in July 2026. Johnson and Johnson said it would appeal again.
M: And sometimes the company wins.
D: It does. In 2026 juries sided with Johnson and Johnson in Pittsburgh, in Cleveland, in Oklahoma, and in Connecticut. There was no award in any of those.
R: What about the case that made all this famous?
D: Ingham, in St. Louis. Twenty two women with ovarian cancer. The award was cut from four point six nine billion dollars to about two point one billion. In 2021 the Supreme Court refused to hear the company's appeal.
M: So when you see a huge number, ask one question. Is that still true today?
D: That's exactly what this page is for. And none of these results tells you what another case would bring.
`),
  "companies:": talk(`
M: You used a powder. So which company made it, and can anyone still make a claim against them?
D: It depends on the company. They're in very different places right now.
R: Start with the big one.
D: Johnson and Johnson can still be sued over mesothelioma. Cases are being filed and tried. The settlement in the news is for ovarian cancer only.
M: Who else can be sued?
D: Colgate, over a powder called Cashmere Bouquet. And Merck, over Dr. Scholl's foot powder, for the years it owned the brand. Both companies dispute the claims. Merck won its first trial, but later that year juries did put fault on the powder.
R: And the ones that went bankrupt?
D: Avon is one. A trust began taking talc claims on November thirtieth, 2026. Many people have three years to file with it. But only claims filed in the first year are sure to be reviewed, and the money can run out. So ask a lawyer soon.
M: And the companies that mined the talc?
D: Several are in bankruptcy, and we found no trust open yet. Revlon had a trust, and it stopped taking claims in 2024.
R: What if I don't know which brand it was?
D: That's common. Write down what you truly remember, and leave the rest blank.
M: This changes quickly. The page shows when each company was last confirmed.
`),
  "about:": talk(`
M: You should always know who's behind a website like this one. So who is it?
D: A law firm pays for it. The firm's name is on the About page, and at the bottom of every page. If you send us your story here, it goes to that firm.
R: Does that mean I have to use that firm?
D: No. You can choose any lawyer, or none. Everything here is free either way.
M: And us?
D: We're AI. So is the chat, and so are the reports. We can be wrong. That's why the written answers show where each fact came from, so you can check.
R: What about the things people type in?
D: What you write on the Tell us what happened page stays on your own device, unless you choose to send it. Questions you type to the AI are separate. Please read the Privacy page before you share anything private there.
`),
};
