import json
t=json.load(open('/tmp/bt/tuning.json'));o=[f"""// Surf height corrections from past data (see backtest/README.md). Spots or regions with no entry use DEFAULT.
export const DEFAULT = {t['ref']}; // typical correction in California, times the spot's exposure
// California spots: scale (replaces the exposure), and how much more long-period swell grows there (0 = no more than the formula says)."""]
o.append("export const SPOTS = {")
for s,v in t['T'].items(): o.append(f"  '{s}': [{v[0]}, {v[1]}],")
o.append("};\n// Coasts with only Weather Service forecasts to compare with: halfway between DEFAULT and what those forecasts imply.")
o.append("export const REGION = "+json.dumps(t['R']).replace('"','')+";")
o.append("// The coarser models misjudge swell behind the Channel Islands, so each model has its own factor by region.")
o.append("export const MODEL = {")
for r,k in t['K'].items(): o.append(f"  {r}: {json.dumps(k)},".replace('"',''))
o.append("};");open('tuning.mjs','w').write('\n'.join(o)+'\n')
