import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from bi import *

out = []; w = out.append
w(note('The method I used to reach NCLC 9 in writing, in exam order. Each French example has the English meaning under it. Use <b>Hide English</b> at the top to test yourself.'))

# ---------- WRITING A ----------
w(h2('ecrit-a', 'Writing · Section A: the news story (fait divers)', None, 'Writing A'))
w(h3('The 6 themes that keep coming back'))
w('<p>Every Section A prompt fits one of these themes. Prepare a few sentences and expressions for each one and you\'ll never start from zero.</p>')
w('<div class="scroll"><table><thead><tr><th>Theme</th><th>Typical prompt</th></tr></thead><tbody>' + ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in [
  ('1. A strange, unexpected or valuable find', 'Finding money, a painting, an old object'),
  ('2. A heroic act or helping someone', 'Saving someone from drowning'),
  ('3. Something unexpected in a store, mall or street', 'An animal walks into a shop'),
  ('4. Love and relationships', 'A marriage proposal on a mountain'),
  ('5. Accidents, crime, disappearance', 'Someone injured because of speeding'),
  ('6. Problems at parties or public events', 'A power outage, a catering problem')]) + '</tbody></table></div>\n')
w(h3('The rules'))
w(lst([
  ('<b>Answer the 5 questions:</b> when, where, who, how, and how it ended.', 'Every paragraph should help answer one of these.'),
  ('<b>3 paragraphs:</b> 1) the event, the place, the people and the time; 2) what happened and why; 3) the outcome, or "the investigation continues".', 'Keep the story linear and simple. Only add details that matter.'),
  ('<b>Use the passive voice 2–3 times</b> (« a été remarquée », « ont été informés »).', 'It shows you can vary sentence structure, and it is common in French news writing. Mix it with active sentences.'),
  ('<b>Use the imparfait for the background</b> (« alors qu\'elle promenait son chien »).', 'Passé composé for actions, imparfait for what was going on. Using both well shows a higher level.'),
  ('<b>Link every sentence with a connector:</b> en effet, peu après, par conséquent, de surcroît, enfin.', 'Connectors are one of the easiest ways to score higher.'),
  ('<b>Finish with a quote</b> from the person involved.', 'It closes the story and shows how they feel: happy, shocked, disappointed.')], ordered=False))
w(h3('Worked example, paragraph by paragraph'))
w(bi('<i>Sujet : En promenant son chien, une dame trouve une chose intéressante dans une poubelle. En faisant une recherche en ligne, elle pense avoir gagné le gros lot.</i>', 'Prompt: While walking her dog, a woman finds something interesting in a garbage can. After searching online, she thinks she has hit the jackpot.'))
w('<div class="story">')
w(bi('<b>1. L\'événement.</b> La semaine dernière à Paris, une belle peinture a été remarquée par une retraitée dans une poubelle alors qu\'elle promenait son chien dans son quartier. Elle n\'a pas perdu un instant et l\'a rapidement rapportée chez elle afin d\'en découvrir l\'origine.', '1. The event. Last week in Paris, a beautiful painting was noticed in a garbage can by a retired woman while she was walking her dog in her neighbourhood. She didn\'t waste a moment and quickly took it home to find out where it came from.'))
w(note('Why it works: it rephrases the prompt and adds the place and time. « a été remarquée » is passive; « alors qu\'elle promenait » is imparfait.'))
w(bi('<b>2. Ce qui s\'est passé.</b> En effet, elle a lancé une recherche en ligne et a découvert que cette peinture avait été volée il y a une dizaine d\'années. Peu après, elle n\'en croyait pas ses yeux : le tableau valait plus de deux millions de dollars. Par conséquent, les autorités sont arrivées sur les lieux sans tarder, après avoir été informées par la dame.', '2. What happened. She searched online and found out that the painting had been stolen about ten years earlier. Shortly after, she couldn\'t believe her eyes: the painting was worth over two million dollars. As a result, the authorities arrived without delay after being informed by the woman.'))
w(note('Reusable sentence: « Par conséquent, les autorités sont arrivées sur les lieux sans tarder, après avoir été informées par… ». Swap in les pompiers (firefighters), les enquêteurs (investigators) or le propriétaire (the owner).'))
w(bi('<b>3. La fin.</b> De surcroît, après avoir examiné le tableau scrupuleusement, les experts ont confirmé qu\'il s\'agissait bien de l\'original. Enfin, pour son honnêteté, la retraitée a reçu une récompense de 100 000 dollars de la part du musée.', '3. The ending. Moreover, after examining the painting carefully, the experts confirmed it was the original. Finally, for her honesty, the retiree received a $100,000 reward from the museum.'))
w(bi('<b>4. La citation.</b> « Je vais pouvoir profiter de ma retraite », a confié la dame, toujours stupéfaite, à notre rédaction.', '4. The quote. "I\'ll be able to enjoy my retirement," the woman, still amazed, told our newsroom.'))
w('</div>')
w(h3('Expressions to reuse in any story'))
w(lst([
  ("n'en croyait pas ses yeux", "couldn't believe their eyes"),
  ("sans perdre un instant / sans tarder", "without wasting a moment / without delay"),
  ("les secours sont intervenus rapidement", "emergency services quickly stepped in"),
  ("une enquête a été ouverte", "an investigation was opened"),
  ("l'enquête est toujours en cours", "the investigation is still ongoing"),
  ("a confié … à notre rédaction", "told our newsroom")], ordered=False))

# ---------- WRITING B ----------
w(h2('ecrit-b', 'Writing · Section B: the opinion letter', None, 'Writing B'))
w(h3('The 7 themes'))
w(lst([(a, b) for a, b in [
  ('Discipline and rules at school or work', ''), ('Technology, young people and the internet', ''), ('Language and culture', ''),
  ('Climate, transport and the environment', ''), ('Personal and social life', ''), ('Learning a new skill: art or music', ''), ('Justice, surveillance and modern life', '')]], ordered=True).replace('<span class="en"></span>', ''))
w(h3('The structure (aim for 250–300 words)'))
w(lst([
  ('<b>Introduction, 2 sentences:</b> mention the article and give your position.', 'Say whether you agree (une perspective complémentaire) or disagree / partly agree (une perspective nuancée).'),
  ('<b>Exactly 3 body paragraphs, about 45–50 words each:</b> main idea, explanation, real example.', 'Take examples from your work, friends, family or articles. Don\'t invent statistics.'),
  ('<b>Tip:</b> you can open with the side you disagree with, then switch with « En revanche… ».', 'This gives you more to say, as long as the examiner can follow where you are going.'),
  ('<b>Conclusion, 2 sentences:</b> sum up both sides, then say what happens if your idea isn\'t followed.', 'This shows balanced thinking.'),
  ('<b>Closing formula:</b> learn it by heart and reuse it every time.', '')], ordered=False).replace('<span class="en"></span>', ''))
w(h3('Template you can reuse'))
w('<div class="story">')
w(bi('Monsieur le rédacteur en chef,', 'Dear Editor,'))
w(bi('Je vous adresse ce courrier en réponse à votre article publié récemment, dans lequel vous affirmez que « … ». Je souhaiterais partager mes réflexions sur ce sujet afin d\'apporter une perspective nuancée et d\'enrichir le débat que vous avez lancé.', 'I am writing in response to your recent article in which you claim that "…". I would like to share my thoughts on this topic to offer a nuanced perspective and add to the debate you started.'))
w(bi('Tout d\'abord, … / En revanche, … / Enfin, …', 'First, … / On the other hand, … / Finally, …'))
w(bi('En conclusion, bien que …, il est essentiel de … . Sans cela, …', 'In conclusion, although …, it is essential to … . Without this, …'))
w(bi('Je vous remercie de l\'attention que vous porterez à mes arguments. Je suis conscient que certains ne partageront pas mon point de vue, mais je reste à votre disposition pour poursuivre cette discussion.', 'Thank you for considering my arguments. I know some people won\'t share my view, but I am available to continue this discussion.'))
w(bi('Je vous prie d\'agréer, Monsieur le rédacteur en chef, l\'expression de mes salutations distinguées.', 'Yours sincerely.'))
w('</div>')
w(h3('Worked example: « Les jeunes non majeurs devraient voter. »', '"Young people under 18 should be allowed to vote."'))
w('<div class="story">')
w(bi('<b>Argument 1 (pour).</b> Tout d\'abord, il est indéniable que cette mesure permettrait de sensibiliser les adolescents à la responsabilité civique. En votant jeunes, ils comprendraient progressivement l\'importance de leurs décisions pour l\'avenir de la société. Par exemple, c\'est souvent vers quinze ou seize ans que l\'on commence à prendre des responsabilités, au moment où l\'on apprend la citoyenneté à l\'école.', 'Argument 1 (for). First, this measure would clearly make teenagers aware of civic responsibility. By voting young, they would gradually understand how their decisions shape society. For example, it is often around 15 or 16 that we start taking on responsibilities, when citizenship is taught at school.'))
w(bi('<b>Argument 2 (contre).</b> En revanche, on ne peut pas ignorer que ces jeunes manquent encore d\'expérience. Il serait donc plus judicieux de leur enseigner d\'abord le fonctionnement du système politique. En Inde, par exemple, l\'âge légal du vote est de 18 ans, mais l\'étude du système politique commence dès 15 ans.', 'Argument 2 (against). On the other hand, these young people still lack experience. It would be wiser to teach them how the political system works first. In India, for example, the legal voting age is 18, but studying the political system starts at 15.'))
w(bi('<b>Argument 3 (contre).</b> Enfin, abaisser l\'âge du vote pourrait créer un précédent difficile à contrôler. Si les adolescents votent à seize ans, on pourrait aussi relancer le débat sur l\'alcool, la conduite ou le mariage au même âge.', 'Argument 3 (against). Finally, lowering the voting age could set a hard-to-control precedent. If teenagers vote at 16, it could reopen debates about alcohol, driving or marriage at the same age.'))
w(bi('<b>Conclusion.</b> En conclusion, bien que cette mesure puisse responsabiliser les jeunes, il est essentiel de les former d\'abord au fonctionnement réel de la politique. Sans cet apprentissage, elle pourrait avoir des conséquences inattendues.', 'Conclusion. In conclusion, although this measure could make young people more responsible, they must first learn how politics really works. Without that, it could have unexpected consequences.'))
w('</div>')

# ---------- LISTENING ----------
w(h2('ecoute', 'Listening (compréhension orale)', None, 'Listening'))
w(lst([
  ('<b>Start from day one</b>, even if you understand very little.', 'Your ear needs time to get used to the sounds.'),
  ('<b>Listen twice:</b> first with subtitles, then without, and try to recall what you heard.', ''),
  ('<b>Don\'t chase every word.</b> Catch a few key words and build the overall meaning from them.', 'That\'s exactly what the test rewards.'),
  ('<b>Rewatch movies you already know</b>, in French with subtitles.', 'You know the story, so you can focus on the language.'),
  ('<b>Do real exercises</b>, not just podcasts: RFI Le français facile and TV5Monde have exam-style listening questions.', '')], ordered=False).replace('<span class="en"></span>', ''))
w(h3('Podcasts, easiest first'))
w('<ul>' + ''.join(f'<li><a href="{u}" target="_blank" rel="noopener">{n}</a>: {d}</li>' for n, u, d in [
  ('French Conversation for Super Beginners', 'https://podcasts.apple.com/ca/podcast/french-conversation-for-super-beginners/id1661066232', 'slow and easy.'),
  ('French for Beginners', 'https://podcasts.apple.com/us/podcast/french-for-beginners/id582330874', 'good for first-time listeners.'),
  ('Coffee Break French', 'https://coffeebreaklanguages.com/coffeebreakfrench/', 'a conversation between two people.'),
  ('French Chit Chat with Dylane', 'https://open.spotify.com/show/6ns2V3FI04vzYQv15KMDTd', 'sounds, vocabulary and accent.'),
  ('InnerFrench', 'https://innerfrench.com/podcast/', 'my favourite; I listened once a day.')]) + '</ul>\n')

# ---------- READING ----------
w(h2('lecture', 'Reading (compréhension écrite)', None, 'Reading'))
w(lst([
  ('<b>Read a beginner book in French</b> from the library and note new words.', 'Use the new words in your own writing practice.'),
  ('<b>Read news articles that also have audio:</b> read first, then listen.', 'You learn pronunciation and meaning at the same time.'),
  ('<b>Practise with exam-style sites</b> once you\'re past A2.', '')], ordered=False).replace('<span class="en"></span>', ''))
w('<ul>' + ''.join(f'<li><a href="{u}" target="_blank" rel="noopener">{n}</a>: {d}</li>' for n, u, d in [
  ('TV5Monde – Apprendre le français', 'https://apprendre.tv5monde.com/fr', 'exercises by level and theme, including TCF/TEF preparation.'),
  ('RFI – Le français facile', 'https://francaisfacile.rfi.fr/fr/', 'news with reading and listening exercises, close to the exam.'),
  ('Le Figaro', 'https://www.lefigaro.fr/', 'where many fait divers come from.'),
  ('Le Monde', 'https://www.lemonde.fr/', 'articles and podcasts.'),
  ('Le Point du FLE', 'https://www.lepointdufle.net/', 'exercises by type and level, best after A2.'),
  ('CCube Academy (YouTube)', 'https://www.youtube.com/@CCubeAcademy', 'videos in French with English subtitles.')]) + '</ul>\n')

open(__file__.rsplit('/', 2)[0] + '/content/guides/strategy.html', 'w').write(''.join(out))
print('ok')
