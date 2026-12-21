# Religious accuracy rules

1. Never write religious text from memory alone. Fetch the source and compare.
2. Quran: exact Uthmani/Imla'i text with surah:ayah, from a recognised edition (Tanzil, quran.com, or fawazahmed0/quran-api). Never merge, trim or reword an ayah.
3. Hadith: collection + number + grade. Prefer al-Bukhari and Muslim. For other collections, record who graded it; skip weak or unknown-grade reports.
4. Distinguish Prophet's words from a companion's statement, and label accordingly.
5. Never invent virtues, rewards, counts, times or occasions. If no text prescribes a count, label it optional practice.
6. If it cannot be verified, stop and tell the user. Ask them to confirm with a qualified scholar when in doubt.

## `verification` block (required in every video config)
`status:"verified"`, `type`, `reference`, `grade`, `arabic` (must equal the on-screen phrase), `checkedAgainst`, `note`, `checkedOn`.

## Verified entries
| Phrase | Source | Notes |
|---|---|---|
| حَسْبِيَ اللَّهُ وَنِعْمَ الْوَكِيلُ | Sahih al-Bukhari 4564 | Ibn Abbas: Ibrahim's last words when thrown into the fire |
| حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ | Quran 3:173; Bukhari 4563 | plural form, Quranic |
