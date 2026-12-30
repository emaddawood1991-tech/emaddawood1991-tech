# Environments (status: pending review)

| id | Title | Builder | Lighting | Camera | Ambience |
|---|---|---|---|---|---|
| andalus-moonlight | Andalus Moonlight | courtyard | moonlight | pushIn | fountain+night |
| andalus-rain | Andalus Rain | courtyard | rainyEvening | lateral | rain+fountain |
| andalus-fajr | Andalus Fajr | courtyard | morningLight | elevate | birds+fountain |
| andalus-sunset | Andalus Sunset | courtyard | goldenHour | reveal | wind+fountain |
| cordoba-mosque | Cordoba Mosque | cordoba | candlelight | throughArches | room |
| generalife-gardens | Generalife Gardens | courtyard | softInterior | waterLevel | fountain+birds+wind |
| andalus-library | Andalus Library | library | candlelight | pushIn | room+page |
| andalus-balcony | Andalus Balcony | balcony | goldenHour | pullBack | wind |
| andalus-market | سوق الأندلس, The Market of Knowledge | market | goldenHour | souqPush (also souqDrift, souqBack) | room+birds |

Compositions use the folder name: `env-moonlight`, `env-moonlight-wide` (16:9), 15 s.

Market story scenes (merchant stall, balance, books, storyteller) are in `components/story/Souq.tsx`.

| steadfast-night / steadfast-storm / steadfast-dawn | الأندلس — طريق الثبات | market, market, courtyard | moonlight, rainyEvening, goldenHour |

Path of Steadfastness scenes and components: `components/story/Thabat.tsx`.

| time-garden / time-dawn | الأندلس — رحلة الزمن | courtyard | softInterior, goldenHour |

Passage of Time components: `components/story/Time.tsx`.

| ramadan-fajr / sunrise / day / afternoon / maghrib / night | رمضان في الأندلس | courtyard | one fasting day |

Ramadan scene components: `components/story/Ramadan.tsx`. City view with minarets: `ramadan-city` (balcony builder).

| hall-of-dialogue | الأندلس — مجلس الحوار | hall | goldenHour | Scholarly discussion: courtyard, emerald and ivory columns, bookshelves, manuscripts, city skyline. Scenes: `components/story/Hall.tsx`. |

| house-of-knowledge | جامعة الأندلس — دار العلوم | university | goldenHour | Scholarship: upper library galleries, observatory dome, armillary spheres, globes. Scenes: `components/story/Knowledge.tsx`. |
