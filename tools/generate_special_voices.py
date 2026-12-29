#!/usr/bin/env python3
"""
KAMPUS KOMBAT — Dedicated Special Power & Ultimate Dialogue Generator

Generates ONLY the exact special-power, ultimate, and companion MP3s
using the SAME free edge-tts Indian neural profiles already used in setup.
- NEVER overwrites existing approved select/victory/Maya 2 Native clips!
- Stores each special dialogue in its own dedicated sp_*.mp3 file.
- Updates assets/audio/manifest.json with exact (speaker, move/event) mappings.
- Zero paid APIs, zero browser speechSynthesis.
"""

import asyncio
import json
import sys
from pathlib import Path

import edge_tts

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate_maya2_samples import ROOT, AUDIO_DIR, MANIFEST_PATH, SPEAKERS
from generate_edge_samples import EDGE_PROFILES

# Exact special-power & companion dialogue mapping (matches spec word-for-word!)
SPECIAL_CLIPS = [
    # 1. JEET – BULLET BABA
    ("jeet", "s1", "sp_s1", "shouting", "Side ho ja bhai, Bullet aa rahi hai!", "साइड हो जा भाई, Bullet आ रही है!"),
    ("jeet", "s2", "sp_s2", "excitement", "Baby, aaj milke dhamaal machate hain!", "Baby, आज मिलके धमाल मचाते हैं!"),
    ("jeet", "s3", "sp_s3", "shouting", "Ab sun meri Bullet ki dahaad!", "अब सुन मेरी Bullet की दहाड़!"),
    ("jeet", "superStart", "sp_ult", "dramatic", "Pyaar bhi, speed bhi... aur tabahi bhi!", "प्यार भी, speed भी... और तबाही भी!"),
    ("jeet_gf", "s2Gf", "sp_s2Gf", "playful", "Haan baby, chalo! Full dhamaal!", "हाँ baby, चलो! Full धमाल!"),

    # 2. SUMIT – DUMBBELL DESTROYER
    ("sumit", "s1", "sp_s1", "shouting", "Ab kha asli gym ka power!", "अब खा असली gym का power!"),
    ("sumit", "s2", "sp_s2", "anger", "Protein piya hai bhai, mazaak nahi!", "Protein पिया है भाई, मज़ाक नहीं!"),
    ("sumit", "s3", "sp_s3", "loud_comic", "Bhai, LUCKNOW CHALTE HAI!", "भाईईई, Lucknow चलते हैं!"),
    ("sumit", "superStart", "sp_ult", "shouting", "Ab aaya asli beast mode!", "अब आया असली beast mode!"),

    # 3. DURGESH – DISTRACTED CODER
    ("durgesh", "s1", "sp_s1", "frustrated_funny", "Bhai, assignment pending hai... par pehle tu!", "अरे भाई, assignment pending है... पर पहले तू!"),
    ("durgesh", "s2", "sp_s2", "confused_funny", "Yeh code chal kyun nahi raha yaar?!", "ये code चल क्यों नहीं रहा यार?!"),
    ("durgesh", "s3", "sp_s3", "excitement", "Arey ruk, girlfriend ka call aa raha hai!", "अरे रुक, girlfriend का call आ रहा है!"),
    ("durgesh", "superStart", "sp_ult", "funny_panic", "Coding baad mein, girlfriend pehle!", "Coding बाद में, girlfriend पहले!"),
    ("durgesh_gf", "s3Gf", "sp_s3Gf", "bihari_playful", "Humse baat karo pehle!", "हमसे बात करो पहिले!"),
    ("durgesh_gf", "superGf", "sp_superGf", "proud_cute", "Humra Durgesh sabse best hai!", "हमरा दुर्गेश सबसे best है!"),

    # 4. ADARSH – DOUBLE TROUBLE
    ("adarsh", "s1", "sp_s1", "funny_panic", "Arey bhai, dono ek saath?!", "अरे भाई, दोनों एक साथ?!"),
    ("adarsh", "s2", "sp_s2", "dramatic_funny", "Bhai, ab toh gaya main!", "भाई, अब तो गया मैं!"),
    ("adarsh", "s3", "sp_s3", "funny_panic", "Arre tum dono shaant ho jao!", "अरे तुम दोनों शांत हो जाओ!"),
    ("adarsh", "superStart", "sp_ult", "dramatic_funny", "Aaj toh dono milke meri jaan logi!", "आज तो दोनों मिलके मेरी जान लोगी!"),

    # Girlfriend 1 (playful pink energy)
    ("adarsh_gf1", "s1Gf1", "sp_s1Gf1", "bubbly", "Baby, main aa gayi! Ab kya karna hai?", "Baby, मैं आ गई! अब क्या करना है?"),
    ("adarsh_gf1", "s2Gf1", "sp_s2Gf1", "excitement", "Idhar se pink power attack!", "इधर से pink power attack!"),
    ("adarsh_gf1", "s3Gf1", "sp_s3Gf1", "jealous_cute", "Pehle maine call kiya tha, samjhi?!", "पहले मैंने call किया था, समझी?!"),
    ("adarsh_gf1", "superGf1", "sp_ultGf1", "playful", "Pink blast! Dono milke udha dete hain!", "Pink blast! चलो मिलके उड़ा देते हैं!"),

    # Girlfriend 2 (distinct bold purple energy)
    ("adarsh_gf2", "s1Gf2", "sp_s1Gf2", "assertive", "Hatt jao, main bhi aa gayi hoon!", "हट जाओ, मैं भी आ गई हूँ!"),
    ("adarsh_gf2", "s2Gf2", "sp_s2Gf2", "assertive", "Udhar se purple combo!", "उधर से purple combo!"),
    ("adarsh_gf2", "s3Gf2", "sp_s3Gf2", "jealous_sassy", "Excuse me, Adarsh sirf mera hai!", "Excuse me, आदर्श सिर्फ़ मेरा है!"),
    ("adarsh_gf2", "superGf2", "sp_ultGf2", "shouting", "Purple storm! Khatam kar do isko!", "Purple storm! अब ख़त्म कर दो इसको!"),
]


async def synth_one(text: str, profile: dict, out_path: Path):
    out_path.parent.mkdir(parents=True, exist_ok=True)
    comm = edge_tts.Communicate(
        text=text,
        voice=profile["voice"],
        rate=profile["rate"],
        pitch=profile["pitch"],
    )
    await comm.save(str(out_path))


async def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {
        "version": 2,
        "provider": "maya2-native + edge-tts-neural (free)",
        "speakers": SPEAKERS,
        "clips": {},
    }
    manifest.setdefault("clips", {})

    # Clear ONLY old sp_* mappings under each special category so every special slot points STRICTLY to its exact dialogue!
    generated = 0
    kept = 0
    failed = 0

    for sp_id, event_key, clip_id, emotion, display_text, hi_text in SPECIAL_CLIPS:
        prof = EDGE_PROFILES[sp_id]
        rel_path = f"assets/audio/{sp_id}/{clip_id}.mp3"
        out_path = ROOT / rel_path
        manifest["clips"].setdefault(sp_id, {})

        # For English-primary voices, Roman Hinglish sounds crisper; for hi-IN voices, Devanagari + English shines!
        tts_text = display_text if prof["voice"].startswith("en-IN") else hi_text

        entry = {
            "id": clip_id,
            "url": rel_path,
            "category": event_key,
            "emotion": emotion,
            "text": display_text,
            "tts": tts_text,
            "voice": f"{prof['voice']} ({prof['pitch']}, {prof['rate']})",
            "source": "edge-tts-free",
            "exact": True,
            "generated": True,
        }

        if out_path.exists() and out_path.stat().st_size > 2048:
            print(f"  [EXISTS] {rel_path}", flush=True)
            kept += 1
        else:
            try:
                await synth_one(tts_text, prof, out_path)
                size_kb = out_path.stat().st_size / 1024
                print(f"  [OK] {rel_path} ({size_kb:.1f} KB) -> \"{display_text}\"", flush=True)
                generated += 1
            except Exception as exc:
                failed += 1
                print(f"  [FAIL] {rel_path}: {exc}", file=sys.stderr, flush=True)
                continue

        # Assign as the SINGLE exact entry for this special-power slot (never mixes with other specials!)
        manifest["clips"][sp_id][event_key] = [entry]

    # Build explicit move -> dialogue lookup table in manifest.json too (for easy debugging & future real recordings!)
    manifest["special_map"] = {
        "jeet": {
            "bulletCharge":   [{"speaker": "jeet", "event": "s1"}],
            "pillionPower":   [{"speaker": "jeet", "event": "s2"}, {"speaker": "jeet_gf", "event": "s2Gf"}],
            "thunderKick":    [{"speaker": "jeet", "event": "s3"}],
            "super":          [{"speaker": "jeet", "event": "superStart"}, {"speaker": "jeet_gf", "event": "superGf"}],
        },
        "sumit": {
            "dumbbellSmash":  [{"speaker": "sumit", "event": "s1"}],
            "proteinPunch":   [{"speaker": "sumit", "event": "s2"}],
            "lucknowCar":     [{"speaker": "sumit", "event": "s3"}],
            "super":          [{"speaker": "sumit", "event": "superStart"}],
        },
        "durgesh": {
            "assignmentPending": [{"speaker": "durgesh", "event": "s1"}],
            "codingError":       [{"speaker": "durgesh", "event": "s2"}],
            "gfCall":            [{"speaker": "durgesh", "event": "s3"}, {"speaker": "durgesh_gf", "event": "s3Gf"}],
            "super":             [{"speaker": "durgesh", "event": "superStart"}, {"speaker": "durgesh_gf", "event": "superGf"}],
        },
        "adarsh": {
            "doubleCall":     [{"speaker": "adarsh", "event": "s1"}, {"speaker": "adarsh_gf1", "event": "s1Gf1"}, {"speaker": "adarsh_gf2", "event": "s1Gf2"}],
            "loveTriangle":   [{"speaker": "adarsh", "event": "s2"}, {"speaker": "adarsh_gf1", "event": "s2Gf1"}, {"speaker": "adarsh_gf2", "event": "s2Gf2"}],
            "jealousyAttack": [{"speaker": "adarsh", "event": "s3"}, {"speaker": "adarsh_gf1", "event": "s3Gf1"}, {"speaker": "adarsh_gf2", "event": "s3Gf2"}],
            "super":          [{"speaker": "adarsh", "event": "superStart"}, {"speaker": "adarsh_gf1", "event": "superGf1"}, {"speaker": "adarsh_gf2", "event": "superGf2"}],
        },
    }

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"\n=== DONE | Generated: {generated} | Kept: {kept} | Failed: {failed} ===", flush=True)
    if failed:
        sys.exit(2)


if __name__ == "__main__":
    asyncio.run(main())
