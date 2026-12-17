import glob,re
# Stop Android's overscroll stretch/glow so the date bar and bottom bar never get pushed when you pull past the edge.
fs=glob.glob('android/app/src/main/java/**/MainActivity.java',recursive=True)
if not fs:print('WARNING: MainActivity.java not found, overscroll not disabled')
for f in fs:
    s=open(f).read()
    if 'OVER_SCROLL_NEVER' in s:continue
    code='''
    @Override
    public void onResume() {
        super.onResume();
        try { getBridge().getWebView().setOverScrollMode(android.view.View.OVER_SCROLL_NEVER); } catch (Exception e) {}
    }
'''
    n=re.sub(r'(public class MainActivity extends BridgeActivity\s*\{)\s*\}',lambda m:m.group(1)+code+'}',s,count=1)
    if n==s:print('WARNING: unexpected MainActivity, overscroll not disabled')
    else:open(f,'w').write(n)
