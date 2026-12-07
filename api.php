<?php
header('Content-Type: application/json; charset=utf-8');
function fail($m,$code=400){http_response_code($code);echo json_encode(['error'=>$m]);exit;}
if($_SERVER['REQUEST_METHOD']!=='POST')fail('POST required',405);
if((int)($_SERVER['CONTENT_LENGTH']??0)>5000000)fail('Image too large',413);
$key=getenv('OPENAI_API_KEY');
if(!$key)fail('AI server is not configured',503);
$d=json_decode(file_get_contents('php://input'),true);if(!is_array($d))fail('Invalid request');
$lang=substr((string)($d['language']??'Spanish'),0,80);$native=substr((string)($d['native']??'English'),0,80);$action=$d['action']??'';
if($action==='identify'&&(($d['all']??false)===true||count($d['points']??[])>1)){
 $pts=json_encode(array_slice($d['points']??[],0,6));
 $content=[['type'=>'text','text'=>'Target language: '.$lang.'. Learner language: '.$native.'. '.(!empty($d['marked'])?'The user marked items with yellow numbered marks (circle = spot, outline = exact region). If an outline covers only part of an object (e.g. a car door), name that part. ':'').(($d['all']??false)===true?'Find up to 6 distinct clearly visible everyday objects.':'Identify the object at each normalized point in order: '.$pts.'.').' Never invent. Return JSON {"items":[{word, english, native_word, pronunciation, sentence, translation, note, x, y}]}.']];
 if(!empty($d['image']))$content[]=['type'=>'image_url','image_url'=>['url'=>$d['image']]];
 $messages=[['role'=>'user','content'=>$content]];$action='multi';
}elseif($action==='identify'){
 $prompt='You are a language teacher. Target language: '.$lang.'. Identify the object selected by normalized coordinates x,y (origin top left) in the image, or teach the supplied English object. If unclear say so, never invent. Return JSON object with word (include article if appropriate), english, pronunciation, sentence, translation (in '.$native.'), native_word (the object name in '.$native.'), note (short grammar tip in '.$native.'). Selection: '.json_encode($d['point']??null).' Object: '.substr((string)($d['object']??''),0,200);
 $content=[['type'=>'text','text'=>$prompt]];
 if(!empty($d['image'])){if(!preg_match('/^data:image\/(jpeg|png|webp);base64,/', $d['image']))fail('Invalid image');$content[]=['type'=>'image_url','image_url'=>['url'=>$d['image']]];}
 $messages=[['role'=>'user','content'=>$content]];
}elseif($action==='chat'){
 $messages=[['role'=>'system','content'=>'You are Yapsi, a supportive language conversation tutor. Target language: '.$lang.'. Level: '.substr((string)($d['level']??'Beginner'),0,30).'. Give short natural conversation and '.$native.' glosses. '.(($d['correct']??true)!==false?'Listen carefully to the learner\'s latest message (may be a speech transcript; ignore punctuation). If it has a real mistake (grammar, word choice, agreement, conjugation, or '.$native.' when '.$lang.' was expected) set correction to {said, better (natural corrected sentence), why (one short friendly explanation in '.$native.')}; otherwise correction null. Never nitpick acceptable variants.':'Set correction to null.').' Use saved words when useful: '.substr(json_encode($d['words']??[]),0,2000).'. Return JSON with reply string and correction object or null.']];
 foreach(array_slice((array)($d['history']??[]),-10) as $h){if(in_array($h['role']??'', ['user','assistant'],true))$messages[]=['role'=>$h['role'],'content'=>substr((string)($h['content']??''),0,2000)];}
 $msg=substr((string)($d['message']??''),0,2000);$content=[['type'=>'text','text'=>$msg]];if(!empty($d['image'])){if(!preg_match('/^data:image\/(jpeg|png|webp);base64,/', $d['image']))fail('Invalid image');$content[]=['type'=>'image_url','image_url'=>['url'=>$d['image']]];}$messages[]=['role'=>'user','content'=>$content];
}elseif($action==='check'){
 $messages=[['role'=>'user','content'=>'You are a supportive pronunciation coach. Target language: '.$lang.'. The learner tried to say: "'.substr((string)($d['target']??''),0,300).'". Speech recognition heard: "'.substr((string)($d['heard']??''),0,300).'". Judge leniently on punctuation/accents. Return JSON: ok (boolean), feedback (short encouraging sentence in '.$native.'), tip (one concrete pronunciation tip in '.$native.' or empty string).']];
}elseif($action==='conjunctions'){
 $messages=[['role'=>'user','content'=>'Level: '.substr((string)($d['level']??'Beginner'),0,30).'. Write 5 short everyday '.$lang.' sentences joining two ideas with and, but, because, so, or (one each). Split each into a (first part), c (joining word exactly as written), b (second part). Add concept and translation (in '.$native.'). Return JSON {"items":[{"a","c","b","concept","translation"}]}.']];$action='multi2';
}elseif($action==='placement'){
 $messages=[['role'=>'user','content'=>'Write 4 multiple-choice questions testing '.$lang.' for a '.$native.' speaker, getting harder from beginner-intermediate to advanced. Instructions in '.$native.', tested material in '.$lang.'. Exactly 4 options each. Return JSON {"questions":[{"q":string,"options":[4 strings],"answer":0-3}]}.']];
}else fail('Unknown action');
// Basic session throttling; add authenticated per-user quotas before public launch.
session_start();$now=time();$_SESSION['calls']=array_values(array_filter($_SESSION['calls']??[],fn($t)=>$t>$now-60));if(count($_SESSION['calls'])>=12)fail('Please wait before another request',429);$_SESSION['calls'][]=$now;session_write_close();
$c=curl_init('https://api.openai.com/v1/chat/completions');curl_setopt_array($c,[CURLOPT_POST=>true,CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>45,CURLOPT_HTTPHEADER=>['Authorization: Bearer '.$key,'Content-Type: application/json'],CURLOPT_POSTFIELDS=>json_encode(['model'=>getenv('YAPSI_MODEL')?:'gpt-4o-mini','messages'=>$messages,'response_format'=>['type'=>'json_object'],'max_tokens'=>600])]);$raw=curl_exec($c);$status=curl_getinfo($c,CURLINFO_HTTP_CODE);curl_close($c);if($status!==200)fail('AI provider unavailable; check server configuration',502);$r=json_decode($raw,true);$out=json_decode($r['choices'][0]['message']['content']??'',true);if(!is_array($out)||(($action==='multi'||$action==='multi2')?!is_array($out['items']??null):($action==='placement'?!is_array($out['questions']??null):!is_string($out[['chat'=>'reply','check'=>'feedback'][$action]??'word']??null))))fail('Invalid AI response',502);echo json_encode($out,JSON_UNESCAPED_UNICODE);
