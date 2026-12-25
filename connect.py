"""One-time connect for @paysoff1. The Meta token is read from the clipboard, checked, and stored only in GitHub's encrypted secrets."""
import base64,getpass,json,re,subprocess,sys,time,urllib.parse
R='ShankarXD/rivaltoons-engine';A='https://graph.facebook.com/v25.0';IG='paysoff1';PAGE='Paysoff1'
NEED=['pages_show_list','pages_read_engagement','instagram_basic','instagram_content_publish','instagram_manage_insights']
def api(p,d):
    cfg=f'url = "{A}/{p}"\nget\n'+''.join(f'data = "{k}={urllib.parse.quote(str(v),safe="")}"\n' for k,v in d.items())  # via stdin: never in the process list
    r=subprocess.run(['curl','-sS','-m','60','-K','-'],input=cfg,capture_output=True,text=True)
    try:return json.loads(r.stdout)
    except Exception:return {'error':{'message':'no answer from Meta'}}
def gh(*a,**k):return subprocess.run(['gh',*a],capture_output=True,text=True,**k)
def ask(msg):
    input(msg+'\nThen press Enter here. ')
    v=subprocess.run(['pbpaste'],capture_output=True,text=True).stdout.strip()
    if not re.fullmatch(r'EAA\w{60,}',v):v=getpass.getpass('That was not a token. Paste it here (it stays hidden): ').strip()
    subprocess.run(['pbcopy'],input='',text=True);return v
print('\n=== Connect @paysoff1 ===\n')
if gh('auth','status').returncode:sys.exit('GitHub is not signed in on this Mac. Run: gh auth login')
t=ask('STEP 1: in the Graph API Explorer tab press "Generate Access Token", approve (tick Paysoff1 and @paysoff1), then press the copy button.')
have={x['permission'] for x in api('me/permissions',{'access_token':t}).get('data',[]) if x['status']=='granted'}
if not have:sys.exit('Meta did not accept that token. Generate a new one and run this again.')
miss=[p for p in NEED if p not in have]
if miss:sys.exit('Missing permissions: '+', '.join(miss)+'\nTick them in Explorer, generate again, then run this again.')
info=api('debug_token',{'input_token':t,'access_token':t}).get('data',{})
if info.get('expires_at',1) and info.get('expires_at',1)-time.time()<5*86400:
    subprocess.run(['pbcopy'],input=t,text=True);subprocess.run(['open','https://developers.facebook.com/tools/debug/accesstoken/'])
    t=ask('\nSTEP 2: make it long-lasting. In the page that opened: paste (Cmd+V), press Debug, scroll down, press "Extend Access Token", then copy the NEW token.')
pages=api('me/accounts',{'limit':100,'fields':'id,name,access_token,instagram_business_account{id,username}','access_token':t}).get('data',[])
p=next((x for x in pages if (x.get('instagram_business_account') or {}).get('username')==IG),None)
if not p:sys.exit(f'The Page {PAGE} with @{IG} is not included. Generate the token again, choose "Edit settings", tick them, then run this again.')
key,igid=p['access_token'],p['instagram_business_account']['id']
exp=api('debug_token',{'input_token':key,'access_token':t}).get('data',{}).get('expires_at')
if exp:sys.exit('This key would expire soon because Step 2 was not done with the NEW long token. Run this again.')
songs=api('ig_audio',{'audio_type':'music','user_id':igid,'search_query':'phonk','access_token':key})
if gh('secret','set','TOKEN_PAGE_1','-R',R,input=key).returncode:sys.exit('GitHub did not accept the key.')
for _ in range(5):
    f=json.loads(gh('api',f'repos/{R}/contents/data/pages.json').stdout);d=json.loads(base64.b64decode(f['content']))
    for x in d:
        if x['id']=='paysoff1':x['metaId'],x['enabled']=igid,True
        if x['id']=='paysoff1-fb':x['metaId']=p['id']
    body=json.dumps({'message':'connect @paysoff1','sha':f['sha'],'content':base64.b64encode(json.dumps(d,indent=1).encode()).decode()})
    if not gh('api','-X','PUT',f'repos/{R}/contents/data/pages.json','--input','-',input=body).returncode:break
else:sys.exit('Could not save the account settings. Run this again.')
print('\nConnected. Instagram songs:','available' if songs.get('audio') or songs.get('data') else 'not available yet ('+str(songs.get('error',{}).get('message','no results'))[:120]+'), Reels will use the engine beat')
gh('workflow','run','plan.yml','-R',R);print('The engine is planning your first Reels now. You can close this window.')
