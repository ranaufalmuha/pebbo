# Game Design Document — Pebbo

## 1. High Concept

**Pebbo** adalah cozy incremental physics game tentang helper kecil yang meninju batu peridot di arena. Setiap pukulan yang berhasil menghasilkan shard. Setelah dipukul, pebble akan menggelinding ke posisi baru, lalu helper mengejar pebble tersebut untuk memukulnya lagi.

Game ini dibuat dengan prinsip: **satu mekanik utama, banyak kepuasan kecil**.

Core experience-nya bukan combat, bukan mining berat, dan bukan gambling. Game ini lebih seperti mainan fisik yang hidup: pebble bergerak, helper mengejar, memukul, kadang meleset dengan animasi lucu, lalu semuanya berulang menjadi loop idle yang relaxing.

---

## 2. One-Liner

**Pebbo is a cozy incremental game where tiny helpers punch magical peridot pebbles, collect shiny shards, and get cuter with every upgrade.**

Versi Indonesia:

**Pebbo adalah game cozy tentang helper kecil yang meninju pebble peridot, mengumpulkan shard, dan jadi makin lucu lewat upgrade serta kostum.**

---

## 3. Design Pillars

### 3.1 Simple

Game harus langsung dimengerti dalam 5 detik:

1. Ada pebble.
2. Helper mengejar pebble.
3. Helper memukul pebble.
4. Pukulan menghasilkan shard.
5. Shard dipakai untuk upgrade/helper/costume.

Tidak ada sistem kompleks di awal.

### 3.2 Cozy

Game tidak terasa agresif. Tidak ada ledakan besar, laser, monster, damage berdarah, atau efek tegang. Semua aksi dibuat lembut, lucu, dan satisfying.

### 3.3 Tactile

Player harus merasa bahwa pebble punya berat dan helper punya usaha kecil untuk mengejarnya. Gerakan, tumbukan, suara, dan feedback pukulan adalah bagian terpenting.

### 3.4 Cute Failure

Miss bukan hukuman yang bikin frustrasi. Miss harus terasa lucu. Helper bisa terpeleset, memukul udara, berputar, atau malu sebentar. Miss tetap menjadi bagian dari entertainment.

### 3.5 Cosmetics First

Monetization dan retention bisa datang dari attachment ke helper. Helper harus terasa seperti karakter kecil yang ingin dikoleksi, dipakaikan kostum, dan dilihat beraktivitas.

---

## 4. Core Gameplay Loop

### 4.1 Primary Loop

1. Pebble muncul di arena.
2. Helper memilih pebble target.
3. Helper berjalan/berlari kecil ke pebble.
4. Helper mulai animasi punch.
5. Sistem menentukan hit atau miss.
6. Jika hit:

   * Pebble menghasilkan shard.
   * Pebble terdorong dan menggelinding.
   * Helper mencari target lagi.
7. Jika miss:

   * Tidak ada shard atau shard sangat kecil.
   * Helper melakukan animasi lucu.
   * Pebble mungkin tetap bergerak sedikit atau helper harus mengejar ulang.
8. Player memakai shard untuk membeli upgrade, helper baru, atau cosmetics.
9. Loop berulang secara idle.

### 4.2 Secondary Loop

1. Kumpulkan shard.
2. Beli upgrade.
3. Helper lebih efisien.
4. Shard per second naik.
5. Buka helper/costume/arena baru.
6. Game terlihat makin hidup tanpa menjadi terlalu ramai.

---

## 5. Core Mechanic: Punching Pebbles

### 5.1 Pebble

Pebble adalah objek utama di arena. Pebble bisa:

* diam,
* menggelinding,
* memantul pelan di dinding arena,
* ditinju helper,
* menghasilkan shard saat terkena pukulan.

Pebble bukan musuh. Pebble adalah objek resource yang hidup secara fisik.

### 5.2 Punch

Setiap helper memiliki aksi utama: **punch**.

Punch memiliki beberapa kemungkinan hasil:

| Result       | Efek                                                            |
| ------------ | --------------------------------------------------------------- |
| Hit          | Menghasilkan shard dan mendorong pebble                         |
| Miss         | Tidak menghasilkan shard, helper melakukan animasi lucu         |
| Critical Hit | Menghasilkan shard lebih banyak dan pebble terdorong lebih jauh |
| Soft Hit     | Menghasilkan shard kecil, pebble bergerak sedikit               |

Untuk MVP, cukup pakai **Hit** dan **Miss** terlebih dahulu. Critical bisa ditambahkan setelah loop utama terasa fun.

### 5.3 Hit Chance

Setiap helper punya peluang berhasil memukul.

Contoh awal:

* Pebbo: 75% hit chance
* Boxer Pebbo: 85% hit chance
* Sleepy Pebbo: 60% hit chance tapi punya animasi lucu dan murah
* Focus Pebbo: 95% hit chance tapi lebih lambat

Hit chance membuat game punya variasi tanpa perlu mekanik rumit.

### 5.4 Miss Behavior

Miss harus lucu, bukan menyebalkan.

Contoh animasi miss:

* Helper memukul udara dan berputar sedikit.
* Helper hampir jatuh lalu pura-pura tidak terjadi apa-apa.
* Helper terlihat kaget.
* Helper malu dan menutup wajah.
* Helper memukul terlalu pelan lalu pebble tidak bergerak.
* Helper bersin sebelum memukul.

Miss juga bisa tetap memberi reward kecil agar player tidak merasa rugi total.

Contoh:

* Hit: +10 shard
* Miss: +1 sparkle shard

---

## 6. Arena Design

### 6.1 Arena Shape

Arena ideal berbentuk lingkaran atau rounded square.

Tujuannya:

* Pebble tidak mudah stuck di sudut tajam.
* Gerakan terlihat natural.
* Helper mudah mengejar target.
* Visual terasa cozy seperti taman batu kecil.

### 6.2 Arena Boundary

Dinding arena membuat pebble memantul pelan.

Pantulan harus lembut, bukan seperti pinball agresif. Game ini harus terasa calming.

### 6.3 Center Area

Bagian tengah arena bisa menjadi area “shard resonance”. Pebble yang sering dipukul atau melewati area tengah bisa memberi bonus kecil.

Untuk MVP, center area tidak perlu punya aturan kompleks. Cukup menjadi visual focal point.

### 6.4 Pebble Movement

Setelah dipukul, pebble terdorong ke arah tertentu.

Rumus sederhana:

* Helper menghadap pebble.
* Punch memberi impulse ke pebble menjauh dari helper.
* Pebble menggelinding beberapa detik.
* Friction memperlambat pebble.
* Helper mengejar pebble lagi.

Ini menciptakan loop visual yang jelas: **kejar → pukul → pebble pergi → kejar lagi**.

---

## 7. Helper Design

### 7.1 Helper Role

Helper adalah karakter kecil yang melakukan semua aksi utama. Mereka bukan pekerja industri, tapi makhluk cozy yang rajin meninju pebble untuk mengeluarkan shard.

### 7.2 Helper Behavior State Machine

Helper cukup punya state sederhana:

1. **Idle**

   * Berdiri, melihat sekitar, berkedip.
2. **Find Target**

   * Memilih pebble terdekat atau pebble bernilai tinggi.
3. **Move To Target**

   * Berjalan/berlari kecil ke pebble.
4. **Aim**

   * Berhenti sebentar, bersiap memukul.
5. **Punch**

   * Melakukan animasi punch.
6. **React**

   * Hit reaction atau miss reaction.
7. **Repeat**

   * Cari target lagi.

### 7.3 Helper Stats

| Stat        | Fungsi                                |
| ----------- | ------------------------------------- |
| Move Speed  | Seberapa cepat helper mengejar pebble |
| Punch Rate  | Seberapa sering helper bisa memukul   |
| Hit Chance  | Peluang pukulan berhasil              |
| Punch Power | Seberapa jauh pebble terdorong        |
| Shard Bonus | Bonus shard dari pukulan              |

Untuk MVP, cukup gunakan:

* Move Speed
* Punch Rate
* Hit Chance
* Shard Bonus

Punch Power bisa dibuat tetap dulu supaya physics mudah dikontrol.

### 7.4 Helper Types

#### Pebbo

Helper standar.

* Balanced
* Murah
* Cocok untuk awal game

#### Boxer Pebbo

Helper dengan hit chance lebih tinggi.

* Lebih sering hit
* Memakai sarung tinju
* Cocok untuk monetisasi costume

#### Sleepy Pebbo

Helper lambat tapi lucu.

* Sering miss
* Animasi miss paling cute
* Bisa populer sebagai karakter meme

#### Swift Pebbo

Helper cepat.

* Mengejar pebble dengan cepat
* Hit chance biasa
* Bagus untuk arena dengan banyak pebble

#### Lucky Pebbo

Helper dengan peluang critical.

* Tidak perlu di MVP
* Bisa jadi unlock mid-game

---

## 8. Pebble Design

### 8.1 Pebble Types

#### Tiny Peridot Pebble

Pebble awal.

* Nilai rendah
* Mudah dipukul
* Gerakan ringan

#### Smooth Peridot Pebble

Pebble lebih bagus.

* Nilai sedang
* Menghasilkan shard lebih banyak
* Gerakan lebih stabil

#### Heavy Peridot Pebble

Pebble besar.

* Nilai tinggi
* Lebih lambat bergerak
* Butuh helper lebih kuat atau lebih banyak pukulan

#### Glowy Pebble

Pebble rare.

* Kadang muncul
* Memberi bonus shard
* Visual glowing lembut

### 8.2 Pebble Spawn

Pebble bisa muncul dengan dua cara:

1. Player membeli pebble baru.
2. Pebble baru otomatis muncul setelah upgrade tertentu.

Untuk MVP, player cukup membeli pebble dari shop.

---

## 9. Resources and Economy

### 9.1 Main Currency

Currency utama: **Peridot Shard**.

Shard didapat dari:

* successful punch,
* critical punch,
* rare pebble,
* idle bonus,
* milestone reward.

### 9.2 Economy Formula MVP

Contoh sederhana:

* Base shard per hit = pebble value × helper shard multiplier
* Miss reward = 10% dari base shard, atau 0 jika ingin lebih strict
* Critical = 2× base shard

Contoh:

Pebble value = 10
Helper multiplier = 1.2
Hit reward = 12 shard
Miss reward = 1 shard
Critical reward = 24 shard

### 9.3 Upgrade Cost Scaling

Gunakan scaling ringan agar tidak cepat rusak.

Contoh:

Cost = baseCost × 1.15^level

Untuk MVP, hindari angka terlalu besar di awal. Target awal:

* 1 menit pertama: player membeli upgrade pertama.
* 3 menit pertama: player membeli helper kedua.
* 5–8 menit: arena mulai terasa hidup.

---

## 10. Upgrades

### 10.1 Upgrade Categories

#### Helper Speed

Helper bergerak lebih cepat.

#### Punch Accuracy

Mengurangi miss chance.

#### Shard Value

Setiap hit menghasilkan shard lebih banyak.

#### Punch Rhythm

Mengurangi cooldown antar pukulan.

#### Pebble Quality

Pebble menghasilkan shard lebih banyak.

### 10.2 Upgrade Tone

Nama upgrade harus cozy, bukan combat-heavy.

Contoh:

* Better Mittens
* Soft Training
* Shiny Focus
* Pebble Polish
* Comfy Shoes
* Lucky Sprout
* Warm-Up Stretch
* Tiny Gloves

Hindari nama seperti “Damage”, “Attack Power”, “Weapon Upgrade” jika ingin tetap cozy.

Gunakan istilah:

* Punch Strength
* Punch Rhythm
* Accuracy
* Pebble Shine
* Helper Focus

---

## 11. Cosmetics and Monetization

### 11.1 Cosmetic Focus

Cosmetics adalah peluang monetisasi utama karena helper adalah pusat perhatian player.

Cosmetic tidak perlu memengaruhi gameplay. Ini menjaga game tetap fair dan cozy.

### 11.2 Cosmetic Types

#### Hats

* Leaf hat
* Mushroom hat
* Miner cap
* Beanie
* Wizard hat
* Frog hood
* Tiny crown

#### Gloves

* Boxing gloves
* Wool gloves
* Star gloves
* Crystal gloves
* Puffy mittens

#### Outfits

* Gardener outfit
* Pajamas
* Adventurer cloak
* Raincoat
* School uniform
* Cozy sweater

#### Expressions

* Sleepy face
* Confident face
* Shy face
* Excited face

#### Trails

* Tiny leaves
* Sparkles
* Soft dust
* Peridot glow

### 11.3 Cosmetic Monetization Options

Potential models:

1. **Premium game + unlockable cosmetics**

   * Cocok untuk Steam.
   * Tidak terasa predatory.

2. **Free demo + paid full version**

   * Demo punya beberapa helper/costume.
   * Full version unlock progression dan cosmetic collection.

3. **Cosmetic DLC packs**

   * Seasonal costume pack.
   * Tidak perlu live-service berat.

4. **Supporter Pack**

   * Berisi costume eksklusif, wallpaper, soundtrack, artbook kecil.

Untuk awal, model paling aman:

**Paid game murah + Supporter Cosmetic Pack.**

---

## 12. Progression

### 12.1 Early Game: First 5 Minutes

Goal:

* Player paham loop.
* Player melihat miss yang lucu.
* Player membeli upgrade pertama.
* Player membeli helper kedua.

Experience:

* 1 pebble
* 1 helper
* Shard income lambat tapi jelas
* Banyak feedback kecil

### 12.2 Mid Game: 5–30 Minutes

Goal:

* Arena mulai hidup.
* Player punya beberapa helper.
* Pebble mulai banyak.
* Upgrade terasa berarti.

Experience:

* 3–8 helper
* 2–5 pebble
* Beberapa costume unlock
* Shard per second jelas naik

### 12.3 Late Game: 30+ Minutes

Goal:

* Player melihat sistem berjalan sendiri.
* Helper collection menjadi motivasi.
* Arena terlihat cozy dan aktif.

Experience:

* 10+ helper
* Multiple pebble types
* Costume collection
* Optional prestige/reset system

---

## 13. Prestige / Reset System

Prestige tidak wajib untuk MVP, tapi bisa ditambahkan agar replayability meningkat.

Nama cozy untuk prestige:

* Polish the Vault
* New Season
* Pebble Festival
* Garden Renewal

Efek:

* Reset shard dan upgrade tertentu.
* Memberi permanent bonus.
* Unlock cosmetic/theme baru.

Contoh reward:

* +5% shard from all punches
* +2% accuracy
* rare costume token
* new arena skin

---

## 14. User Interface

### 14.1 Main Screen

Komponen utama:

* Arena di tengah.
* Currency di kanan atas.
* Upgrade panel di kanan.
* Helper/costume panel di bawah atau kanan.
* Small stats panel opsional.

### 14.2 UI Rule

UI jangan mendominasi. Arena harus menjadi fokus.

### 14.3 Important UI Feedback

Saat helper hit:

* Floating text: `+12 shard`
* Soft sparkle
* Small punch sound

Saat helper miss:

* Floating text: `miss!`
* Cute animation
* Soft comedic sound

---

## 15. Art Direction

### 15.1 Visual Style

* Cozy pixel art atau soft 2D illustration.
* Warm lighting.
* Rounded shapes.
* Low visual aggression.
* Soft green peridot palette.

### 15.2 Color Palette

Core colors:

* Peridot green
* Warm beige
* Moss green
* Soft brown
* Cream UI
* Gentle gold accent

Avoid:

* Harsh red
* Neon overload
* Heavy black UI
* Aggressive contrast

### 15.3 Animation Style

Helper animation harus menjadi sumber charm.

Important animations:

* idle blink,
* walk/run,
* aim,
* punch,
* hit reaction,
* miss reaction,
* tired/sleepy idle,
* costume-specific idle.

---

## 16. Audio Direction

Audio sangat penting untuk game seperti ini.

### 16.1 Sound Effects

* Soft pebble clink
* Tiny punch pop
* Shard sparkle
* Footstep tap
* Miss squeak
* UI soft click

### 16.2 Music

* Minimal ambient loop
* Cozy, light, not too melodic
* Should be safe to play for long sessions

### 16.3 Audio Rule

Tidak boleh melelahkan. Karena game akan berjalan lama, semua sound harus pendek, lembut, dan tidak tajam.

---

## 17. Technical Direction

### 17.1 Recommended Stack

* **Tauri**: desktop wrapper
* **React + Vite**: UI, menus, panels
* **PixiJS**: game rendering
* **Matter.js or custom physics**: pebble physics
* **Zustand**: state management
* **LocalStorage / Tauri file system**: save data

### 17.2 Architecture Rule

React jangan dipakai untuk render semua pebble/helper setiap frame.

Recommended split:

* PixiJS handles arena, helper sprites, pebble sprites, animation.
* React handles UI panel, shop, upgrades, settings.
* Game loop runs independently from React render cycle.

### 17.3 Physics Complexity

Keep physics simple.

Pebble needs:

* position,
* velocity,
* friction,
* wall bounce,
* punch impulse.

Helper does not need full physics. Helper can use simple pathfinding/movement:

* choose target,
* move toward target,
* stop near target,
* punch.

---

## 18. MVP Scope

### 18.1 MVP Features

* 1 arena
* 1 pebble type
* 1 helper type
* hit/miss system
* shard currency
* 5 upgrades
* simple save system
* basic sound effects
* basic costume system with 3 costumes

### 18.2 MVP Upgrade List

1. Helper Speed
2. Punch Accuracy
3. Pebble Value
4. Punch Rhythm
5. Extra Helper

### 18.3 MVP Win Condition

No traditional win condition. MVP target is:

* Player can play 15–30 minutes.
* Player sees visible progression.
* Player wants to unlock one more helper/costume.

---

## 19. Vertical Slice Target

A good vertical slice should show:

* cozy arena,
* cute helper,
* pebble rolling,
* punch hit,
* punch miss,
* shard gain,
* upgrade purchase,
* costume change,
* saved progress.

If this feels satisfying, the game has potential.

---

## 20. Differentiation From Gamblers Table

This game shares the broad genre idea of a simple physics incremental loop, but it should clearly differ in:

| Area              | Gamblers Table                | Pebbo                           |
| ----------------- | ----------------------------- | ------------------------------- |
| Fantasy           | Gambling / coin table         | Cozy peridot pebble garden      |
| Main action       | Coin flipping/returning       | Helper punching pebbles         |
| Tone              | Chaotic, gambling obsession   | Cute, relaxing, collectible     |
| Helper identity   | Table assistants              | Pebbo-style cozy creatures      |
| Resource          | Money/coins                   | Peridot shards                  |
| Failure           | Not central                   | Miss is cute and part of charm  |
| Monetization hook | Incremental upgrades          | Helper costumes and collection  |
| Visual identity   | Dark table/casino-like energy | Warm crystal garden/stone arena |

The safest creative direction is to avoid copying:

* coin visuals,
* casino/gambling theme,
* red table layout,
* helper shape/silhouette,
* exact UI composition,
* item names,
* upgrade names,
* sound design.

---

## 21. Prototype Tasks

### Phase 1 — Core Feel

* Create arena.
* Add one pebble.
* Add one helper.
* Helper chases pebble.
* Helper punches pebble.
* Pebble rolls after hit.
* Hit creates shard.
* Miss triggers cute animation.

### Phase 2 — Economy

* Add shard counter.
* Add upgrade panel.
* Add helper speed upgrade.
* Add accuracy upgrade.
* Add pebble value upgrade.

### Phase 3 — Charm

* Add 3 miss animations.
* Add soft sound effects.
* Add sparkle particles.
* Add idle animations.
* Add 3 costumes.

### Phase 4 — Demo Polish

* Add save/load.
* Add settings.
* Add tutorial overlay.
* Add Steam capsule/key art.
* Add 10–15 minutes of progression.

---

## 22. Key Risks

### Risk 1: The loop feels boring

Solution:

* Improve animation timing.
* Add better sound feedback.
* Make hit/miss visually satisfying.
* Add early upgrades faster.

### Risk 2: Too much chaos

Solution:

* Limit pebble count.
* Use soft particles.
* Keep movement speed moderate.
* Avoid screen shake.

### Risk 3: Too similar to inspiration

Solution:

* Push crystal garden theme.
* Use punching instead of flipping.
* Make miss behavior central.
* Make cosmetics and helper personality core.

### Risk 4: React performance issues

Solution:

* Render gameplay in PixiJS.
* Keep React for UI only.
* Batch state updates.
* Do not update React state every frame.

---

## 23. Success Criteria

The prototype is successful if:

* Player understands the game without explanation.
* Watching helper punch pebble feels satisfying.
* Miss makes player smile, not annoyed.
* Player wants to buy at least one upgrade.
* Player wants to unlock or change helper costume.
* The game can run smoothly for long idle sessions.

---

## 24. Current Best Title Options

1. **Pebbo**
2. **Pebbo Punch**
3. **Tiny Pebble Punchers**
4. **Peridot Pebble Garden**
5. **Pebbo’s Peridot Ring**
6. **Shard Punchers**
7. **Little Peridot Keepers**

Final current title: **Pebbo**.

---

## 25. Summary

Pebbo is a cozy incremental physics game built around one readable mechanic: helpers chase and punch magical peridot pebbles to generate shards. The game should remain simple, light, and charming. The strongest differentiator is not complexity, but personality: cute miss animations, cozy helper behavior, soft crystal visuals, and collectible costumes.

The MVP should focus on feel first. If one helper chasing one pebble and occasionally missing already feels fun to watch, the foundation is strong.
