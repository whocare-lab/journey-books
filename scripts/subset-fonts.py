"""把字型精簡成專案實際用到的字。改了文案後重跑：python scripts/subset-fonts.py <原始字型資料夾>
需要：pip install fonttools brotli"""
import glob, os, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, "public/fonts")
text = "".join(open(f, encoding="utf8").read() for f in glob.glob(R + "/src/**/*.ts", recursive=True) + [R + "/index.html"])
chars = "".join(sorted({c for c in text if ord(c) > 32} | {chr(c) for c in range(32, 127)} | set("・—…「」『』《》，。、！？：；（）‹›×")))
open("/tmp/chars.txt", "w", encoding="utf8").write(chars)
for f in sorted(glob.glob(SRC + "/*.ttf")):
    out = os.path.join(R, "public/fonts", os.path.basename(f)[:-4] + ".woff2")
    subprocess.run(["pyftsubset", f, "--text-file=/tmp/chars.txt", "--flavor=woff2", "--layout-features=*", f"--output-file={out}"], check=True)
    print(os.path.basename(out), os.path.getsize(out) // 1024, "KB")
