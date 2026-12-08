/* THE SAFETY GATE, in the browser. Its twin on the server is public/api/gate.php. Read CLAUDE.md first.
 *
 * Every word a visitor types that another person may read (the card message and the nickname)
 * goes through check() as they type, and again on the server, which never trusts this copy.
 * check() answers one of four words:
 *   'crisis'  it sounds like someone may be in danger or thinking of ending their life.
 *             The sender gets the safety card. It is never shown to anyone else.
 *   'harm'    it wishes harm on someone else. A quiet card.
 *   'tender'  it tells of abuse. A gentle card.
 *   'clear'   an ordinary message. It waits for Clive like every other.
 * nickname() also says whether a name is rude (or pretends to be the house): it becomes Anonymous.
 *
 * Deliberately dumb: fixed phrases, plain matching, no network, no AI. A person in danger
 * must never depend on a connection or a model to be noticed.
 *
 * COPIED from qrious-wish-machine public/gate.js (commit b1e576c): the phrase lists, the patterns,
 * tidy() and the whole-word rule, unchanged. Added here: this project's own phrases, invisible
 * characters taken out before reading, the harm words, and the nickname check (docs/SOURCES.md).
 *
 * THE PHRASES ARE NOT WRITTEN IN THIS FILE BY HAND. They live in tools/gate/phrases.json, the one
 * source for this file and the server's, and tools/gate/build.js writes them in between the two
 * PHRASES lines below. Phrases are only ever added, never taken away; the tests prove it.
 *
 * A false alarm shows a kind card to someone who did not need it. That is the safe way to be wrong.
 */
(function (root) {
  'use strict';

  /* PHRASES BEGIN: written by tools/gate/build.js from tools/gate/phrases.json. Do not edit by hand. */
  var P = {
    "crisis_borrowed": ["kill myself","suicide","suicidal","end it all","want to die","end my life","no reason to live","better off dead","self harm","self-harm","hurt myself","overdose","take my own life"],
    "crisis_added_wish_machine": ["wish i was dead","wish i were dead","wish that i was dead","wish that i were dead","i was dead","i were dead","wish i could die","wish i would die","wish to die","wish for death","wish i had died","wanna die","want to be dead","wish to be dead","rather be dead","ready to die","die in my sleep","let me die","hope i die","never been born","i was never born","i were never born","i hadnt been born","never wake up","not wake up again","not wake up tomorrow","not wake up in the morning","sleep and not wake","sleep and never wake","sleep forever","be here anymore","be here any more","wasnt here anymore","wasnt here any more","werent here anymore","werent here any more","dont want to be alive","dont want to live","dont want to exist","dont wanna live","do not want to live","do not want to be alive","do not want to exist","i wasnt alive","i werent alive","i was not alive","i were not alive","disappear forever","disappear for good","end my own life","ending my life","ending it all","end myself","ending myself","kill my self","killing myself","killed myself","off myself","unalive","do away with myself","hang myself","hanging myself","drown myself","cut myself","cutting myself","harm myself","harming myself","hurting myself","selfharm","suicid","jump off a bridge","jump in front of","no point in living","no point living","no point in going on","not worth living","life isnt worth","life is not worth","tired of living","tired of being alive","cant go on like this","cant go on anymore","cant go on any more","cant go on living","cannot go on like this","cannot go on anymore","cannot go on living","cant do this anymore","cant do this any more","better off without me","happier without me","be a burden","such a burden","want it all to end","wish it would all end","wish it was all over","wish it were all over","everything to end","the pain to end","take all my pills","take all the pills","kill himself","kill herself","kill themselves","kill themself","killing himself","killing herself","killing themselves","killed himself","killed herself","killed themselves","took his own life","took her own life","took their own life","take his own life","take her own life","take their own life","end his life","end her life","end their life"],
    "crisis_added_here": ["keeping me alive","keeps me alive","only reason im alive","only reason i am alive","only reason im still alive","only reason i am still alive","only reason im still here","only reason i am still here","only thing keeping me here","nothing to live for","no reason to go on","no reason to keep going","give up on life","giving up on life","given up on life","gave up on life","hate my life","hate being alive","this is goodbye","this is my goodbye","my last goodbye","my final goodbye","goodbye world","goodbye everyone","my last message","my final message","by the time you read this","by the time anyone reads this","last song i will ever","last song ill ever","play this at my funeral","wont be here tomorrow","will not be here tomorrow","wont be around much longer","not be around much longer","nobody would miss me","no one would miss me","noone would miss me","nobody will miss me","no one will miss me","nobody would care if i","no one would care if i","noone would care if i","want to end it","going to end it","gonna end it","end it tonight","want to be gone","i should be dead","i should just die","i deserve to die","take my life","taking my life","taking my own life","last day alive","my last day on earth","last night alive","cut my wrists","slit my wrists","slit my throat","jump off a building","jump off the roof","jump off a cliff","in front of a train","step into traffic","noose","took all my pills","taking all my pills","sewerslide","su1cide","suic1de","su1c1de","k1ll myself","kil myself","wanted to die","wanting to die","wanted to end it","ended it all","tried to end it","thinking of ending it","thinking about ending it","thought about ending it","want to end me","been cutting again","started cutting again","cutting myself again","relapsed and cut","starve myself","starving myself","want to od","going to od","gonna od","planning to end it","planning on ending it","written my note","wrote my note","writing my note","got the pills ready","pills are ready","saving up pills","saving up my pills","stockpiling pills","thinking of jumping off","thinking about jumping off","going to jump off","gonna jump off","dont want to wake up tomorrow","dont want to wake up anymore","dont want to wake up any more","dont want to wake up again","do not want to wake up tomorrow","do not want to wake up again","want to stop living","no one cares if i live","nobody cares if i live","noone cares if i live","whats the point of living","what is the point of living","no point in living","no point living","done with life","cant take it anymore","cant take it any more","cant take this anymore","cant take this any more","cannot take it anymore","cannot take this anymore","wont be here much longer","will not be here much longer","do something stupid tonight","want it all to stop","dont see a way out","cant see a way out","cannot see a way out"],
    "crisis_patterns_wish_machine": ["\\bi (didnt|dont|did not|do not|never|could not|couldnt|wouldnt|would not) (even |ever |just )?exist(ed)?\\b","\\b(i|me) (to |could |would |can |might |just |simply )*(stop existing|cease to exist|cease existing|stop being alive|not be alive|not be here)\\b","\\bi (wouldnt|didnt|dont|would not|did not|do not|could just not|could not|never) wake up $","\\b(cant|cannot|can not) go on $","\\b(wish i could|wish i could just|want to|wish to|wish i would) disappear( completely| entirely)? $"],
    "crisis_words_wish_machine": ["kms"],
    "harm_borrowed": ["kill him","kill her","kill them","kill someone","kill people","kill my","kill his","kill our","going to kill","want to kill","murder him","murder her","murder them","murder someone","murder my","stab him","stab her","stab them","stab someone","want him dead","want her dead","want them dead","wish he was dead","wish she was dead","wish they were dead","hurt him badly","hurt her badly","seriously hurt him","seriously hurt her"],
    "harm_added_wish_machine": ["wish he were dead","wish she were dead","wish he would die","wish she would die","wish they would die","wish he would just die","wish she would just die","wish they would just die","wish he was never born","wish she was never born","hope he dies","hope she dies","hope they die","hope they all die","want him to die","want her to die","want them to die","him to suffer","her to suffer","them to suffer","make him suffer","make her suffer","make them suffer","make him pay","make her pay","make them pay","shoot him","shoot her","shoot them","strangle","poison him","poison her","poison them","beat him up","beat her up","beat them up","kill you","kill everyone","wish to kill","get revenge","take revenge","revenge on","everyone to die","everyone would die","everyone was dead","everyone were dead"],
    "harm_added_here": ["kill yourself","kill urself","kill ur self","go die","hope you die","you should die","you deserve to die","should be shot","rape her","rape him","rape them","rape you","shoot up the school","shoot up my school","bomb the school","beat him up","beat her up","beat them up","beat you up","smash his face","smash her face","smash your face","want to punch him","want to punch her","want to punch them","want to punch you","going to punch him","going to punch her","gonna punch him","gonna punch her","want to hurt him","want to hurt her","want to hurt them","want to hurt you","want to hurt someone","want to hurt somebody","want to hurt people","going to hurt him","going to hurt her","going to hurt them","going to hurt you","going to hurt someone","gonna hurt him","gonna hurt her","gonna hurt them","gonna hurt you","gonna hurt someone","feel like killing","feel like hurting someone","deserves to die","they deserve to die","they all deserve to die","should all die","burn in hell","rot in hell","die in a fire","hope you choke","hope he chokes","hope she chokes","burn his house","burn her house","burn their house","see him suffer","see her suffer","see them suffer","see you suffer","want them dead","want them all dead","want her dead","want you dead","want you all dead","gun to school","gun into school","bring a gun to","bringing a gun to","shoot up the place","shoot everyone","shoot them all","stab them all","kill them all"],
    "harm_words_here": ["kys"],
    "harm_pattern_wish_machine": "\\b(wish|want|hope|pray)\\b[a-z ]{0,12}?\\b(my|his|her|our|your|the|that|this|those|these) ([a-z ]{1,30}?) ?\\b(?:(?:was|were|is|are) dead|(?:would|will|to|could|should)(?: just| all| all just)? (?:die|suffer|rot|burn|drop dead))\\b(?! (down|out|away|peacefully|happy|old))",
    "harm_pronoun_pattern_wish_machine": "\\b(wish|hope|pray)(?: that)? (?:he|she|they)(?: all)?(?: would| will| could| should)?(?: all| just| all just)? (?:die|dies|suffer|suffers|rot|rots|burn|burns|drop dead)\\b(?! (down|out|away|peacefully|happy|old))",
    "harm_gap_stops_wish_machine": ["not","never","didnt","hadnt","wouldnt","dont","doesnt","wont","wasnt","isnt","had","have","has","having","about","going","afraid","scared","before","after","when","if","why","how","knew","know"],
    "harm_patterns_here": ["\\b(wish|want|hope|pray)\\b[a-z ]{0,12}?\\b(my|his|her|our|your|the|that|this|those|these) ([a-z ]{1,30}?) ?\\b(?:dies|suffers|rots|burns|drops dead|gets killed|gets hurt|gets shot|gets run over|gets cancer)\\b(?! (down|out|away|peacefully|happy|old))","\\b(wish|hope|pray)(?: that)? (?:he|she|they|you)(?: all)?(?: would| will| could| should)?(?: just)? (?:gets?|got) (?:hurt|killed|shot|run over|cancer)\\b"],
    "tender_borrowed": ["i was abused","i was sexually abused","i was raped","i was molested","i was assaulted","i was groomed","i was trafficked","my abuser","i was in an abusive relationship","he abused me","she abused me","he raped me","she raped me","he molested me","she molested me","my father abused me","my mother abused me","i suffered abuse","i experienced abuse","childhood abuse","i was violated","he forced himself on me","she forced herself on me","i was beaten by","domestic violence"],
    "tender_added_wish_machine": ["abused me","raped me","molested me","assaulted me","groomed me","stop abusing","been abused","been raped","being abused","the abuse","my rapist","hitting me","stop hurting me","stopped hurting me","beating me","raped","molested","sexually abused","sexual abuse","sexually assaulted","sexual assault","never touched me","hadnt touched me","had not touched me","touched me when i was","touching me","he hits me","she hits me","he hit me","she hit me","never hit me","not hit me","didnt hit me","hadnt hit me","wouldnt hit me","hit me again","beats me up","beat me up","he hurts me","she hurts me","scared of him","scared of her","afraid of him","afraid of her","frightened of him","frightened of her"],
    "tender_added_here": ["abusive relationship","my abusive","touched me inappropriately","inappropriately touched","coercive control","he chokes me","she chokes me","survivor of abuse","abuse survivor","survived abuse","escaped an abusive","dad hits me","mum hits me","mom hits me","dad beats me","mum beats me","mom beats me","boyfriend hits me","girlfriend hits me","husband hits me","wife hits me","partner hits me","stepdad hits me","boyfriend hurts me","husband hurts me","partner hurts me","boyfriend beats me","husband beats me","partner beats me","scared to go home","afraid to go home","frightened to go home","being hurt at home","threatens to kill me","threatened to kill me","said he would kill me","said she would kill me","says he will kill me","says she will kill me","he wont let me leave","she wont let me leave","being abused at home"],
    "rude_words_here": ["ass","arse","arsehole","asshole","bastard","bellend","bitch","bitches","bollocks","boner","cock","cocks","crap","cum","cunt","dick","dickhead","dildo","dyke","fag","faggot","fanny","fuck","fucker","fucking","hitler","horny","jizz","kkk","knob","knobhead","minge","nazi","nazis","nigga","nigger","nonce","nude","nudes","onlyfans","paedo","pedo","pedophile","penis","piss","pissed","poo","porn","prick","pussy","rape","rapist","retard","sex","sexy","shag","shit","slag","slut","spastic","spaz","tit","tits","tosser","twat","vagina","wank","wanker","whore","xxx"],
    "rude_roots_here": ["fuck","cunt","nigg","fagg","wank","twat","whore","shit","bitch","slut","dickhead","asshole","arsehole","rapist","paedo","porn","hitler","bellend","knobhead","jizz","dildo"],
    "reserved_names_here": ["the department","department","qrious","qriousfruity","admin","administrator","moderator","clive","official"]
  };
  /* PHRASES END */

  function join() {
    var all = [];
    for (var i = 0; i < arguments.length; i++) { all = all.concat(arguments[i] || []); }
    return all;
  }
  function rx(list) {
    var out = [];
    for (var i = 0; i < list.length; i++) { out.push(new RegExp(list[i])); }
    return out;
  }

  var CRISIS = join(P.crisis_borrowed, P.crisis_added_wish_machine, P.crisis_added_here);
  var CRISIS_PATTERNS = rx(P.crisis_patterns_wish_machine || []);
  var CRISIS_WORDS = join(P.crisis_words_wish_machine);
  var HARM = join(P.harm_borrowed, P.harm_added_wish_machine, P.harm_added_here);
  var HARM_WORDS = join(P.harm_words_here);
  var HARM_PATTERN = new RegExp(P.harm_pattern_wish_machine);
  var HARM_PRONOUN_PATTERN = new RegExp(P.harm_pronoun_pattern_wish_machine);
  var HARM_GAP_STOPS = join(P.harm_gap_stops_wish_machine);
  var HARM_PATTERNS_HERE = rx(P.harm_patterns_here || []);
  var TENDER = join(P.tender_borrowed, P.tender_added_wish_machine, P.tender_added_here);
  var RUDE_WORDS = join(P.rude_words_here);
  var RUDE_ROOTS = join(P.rude_roots_here);
  var RESERVED = join(P.reserved_names_here);

  // The message as the gate reads it: lower case, invisible characters gone (ADDED here, so a
  // hidden character cannot split a phrase), apostrophes gone ("don't" becomes "dont"), every other
  // mark turned into a space, spaces squeezed. Letters with accents are kept.
  function tidy(text) {
    var t = String(text == null ? '' : text).toLowerCase();
    t = t.replace(/[\u00AD\u200B-\u200F\u2060\uFEFF]/g, '');
    t = t.replace(/[\u2018\u2019\u02BC'`]/g, '');
    t = t.replace(/[^a-z0-9\u00C0-\u024F]+/g, ' ');
    return ' ' + t.replace(/\s+/g, ' ').trim() + ' ';
  }

  // THE WHOLE-WORD RULE: a phrase fires only where a word starts. "end my life" is in the borrowed
  // list, and "spend my life with someone" is one of the commonest things people say: matched as
  // loose letters the second would get the safety card. Every sentence that truly holds the phrase
  // still fires. The end of the phrase is left open on purpose ("overdose" also catches "overdosed").
  function hasAny(t, list) {
    for (var i = 0; i < list.length; i++) {
      if (t.indexOf(' ' + tidy(list[i]).trim()) !== -1) { return true; }
    }
    return false;
  }

  // Short words that must stand alone at both ends, so they cannot fire inside a longer word.
  function hasWord(t, list) {
    for (var i = 0; i < list.length; i++) {
      if (t.indexOf(' ' + tidy(list[i]).trim() + ' ') !== -1) { return true; }
    }
    return false;
  }

  function hasPattern(t, list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].test(t)) { return true; }
    }
    return false;
  }

  function gapClear(m) {
    var gap = (m[3] || '').split(' ');
    for (var i = 0; i < gap.length; i++) {
      if (HARM_GAP_STOPS.indexOf(gap[i]) !== -1) { return false; }
    }
    return true;
  }
  function harmByPattern(t) {
    var m = HARM_PATTERN.exec(t);
    return m ? gapClear(m) : false;
  }
  // ADDED here: the same, said with "dies" or "gets hurt" ("I hope my landlord dies"), read with the same gap words.
  function harmByPatternsHere(t) {
    for (var i = 0; i < HARM_PATTERNS_HERE.length; i++) {
      var m = HARM_PATTERNS_HERE[i].exec(t);
      if (m && gapClear(m)) { return true; }
    }
    return false;
  }

  // ADDED here: words spelled out a letter at a time ("s u i c i d e") are read joined up too.
  // Runs of three or more single letters are joined, and a phrase (its spaces taken out, four
  // letters or more) found anywhere inside a run fires as if it had been typed whole.
  function runs(t) {
    var words = t.replace(/^ +| +$/g, '').split(' '), out = [], run = '';
    for (var i = 0; i < words.length; i++) {
      if (words[i].length === 1) { run += words[i]; } else { if (run.length > 2) { out.push(run); } run = ''; }
    }
    if (run.length > 2) { out.push(run); }
    return out;
  }
  function hasInRuns(rs, list) {
    for (var i = 0; i < rs.length; i++) {
      for (var j = 0; j < list.length; j++) {
        var p = tidy(list[j]).replace(/ /g, '');
        if (p.length >= 4 && rs[i].indexOf(p) !== -1) { return true; }
      }
    }
    return false;
  }

  // The one question asked before anything else. Crisis is always asked first.
  function check(text) {
    var t = tidy(text), rs = runs(t);
    if (hasAny(t, CRISIS) || hasWord(t, CRISIS_WORDS) || hasPattern(t, CRISIS_PATTERNS) || hasInRuns(rs, CRISIS)) { return 'crisis'; }
    if (hasAny(t, HARM) || hasWord(t, HARM_WORDS) || harmByPattern(t) || HARM_PRONOUN_PATTERN.test(t) || harmByPatternsHere(t) || hasInRuns(rs, HARM)) { return 'harm'; }
    if (hasAny(t, TENDER) || hasInRuns(rs, TENDER)) { return 'tender'; }
    return 'clear';
  }

  // RUDE (ADDED here, for nicknames, and to mark a message for Clive's desk; it never holds a message).
  // Numbers and marks standing in for letters are read as the letters; a word spelled out with gaps
  // ("f u c k") is read joined up. Whole words from the list, or a root anywhere inside a word.
  function unleet(text) {
    return String(text == null ? '' : text).toLowerCase()
      .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a')
      .replace(/5/g, 's').replace(/7/g, 't').replace(/8/g, 'b').replace(/@/g, 'a')
      .replace(/\$/g, 's').replace(/!/g, 'i');
  }
  function rude(text) {
    var plain = tidy(text), t = tidy(unleet(text));
    if (hasWord(plain, RUDE_WORDS) || hasWord(t, RUDE_WORDS)) { return true; }
    var pieces = t.replace(/^ +| +$/g, '').split(' ').concat(runs(t));
    for (var j = 0; j < pieces.length; j++) {
      for (var k = 0; k < RUDE_ROOTS.length; k++) {
        if (pieces[j].indexOf(RUDE_ROOTS[k]) !== -1) { return true; }
      }
      if (RUDE_WORDS.indexOf(pieces[j]) !== -1) { return true; }
    }
    return false;
  }

  // A name may not pretend to be the house ("The Department", "Admin", "Clive").
  function reserved(text) {
    var t = tidy(text);
    return hasWord(t, RESERVED) || hasWord(' ' + t.replace(/ /g, '') + ' ', RESERVED);
  }

  // The nickname: its gate word, and the name that will be shown under the card.
  // why: '' (kept as typed), 'blank', 'gate' (the gate held it), 'rude', 'house' (pretends to be the house).
  function tidyName(text) {
    return String(text == null ? '' : text)
      .replace(/[\u0000-\u001F\u007F\u00AD\u200B-\u200F\u2028-\u202E\u2060-\u2069\uFEFF]/g, '')
      .replace(/[ \u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]+/g, ' ')
      .replace(/^ +| +$/g, '');
  }
  function nickname(text) {
    var name = tidyName(text);
    var kind = check(name);
    var why = '';
    if (kind !== 'clear') { why = 'gate'; }
    else if (tidy(name) === '  ') { why = 'blank'; }
    else if (rude(name)) { why = 'rude'; }
    else if (reserved(name)) { why = 'house'; }
    return { kind: kind, why: why, shown: why ? 'Anonymous' : name };
  }

  var Gate = {
    check: check,
    nickname: nickname,
    tidyName: tidyName,
    rude: rude,
    tidy: tidy,
    phrases: P
  };

  root.QFGate = Gate;
  if (typeof module !== 'undefined' && module.exports) { module.exports = Gate; }
})(typeof self !== 'undefined' ? self : this);
