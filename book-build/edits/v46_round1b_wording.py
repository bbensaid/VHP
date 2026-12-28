# v46 round 1b: keep the bio to career facts; drop an inference from the California box.
def r(a, b): return {"op": "replace_n", "find": a, "replace": b, "count": 1}
EDITS = [
    r('A native of Tunisia, Bechir speaks Arabic, French, and English, and lives', 'Bechir speaks Arabic, French, and English, and lives'),
    r('The state needs data good enough to show who exceeded the target. Its Data Exchange Framework, under which most large hospitals had to begin sharing records by January 31, 2024 and many small and rural providers by January 31, 2026, serves care rather than spending measurement, so the two efforts still have to be joined. Coverage is moving the other way:',
      'A target is only as good as the spending data that shows who exceeded it. A separate effort, the Data Exchange Framework, deals with the records needed for care: most large hospitals had to begin sharing them by January 31, 2024, and many small and rural providers by January 31, 2026. Coverage is moving the other way:'),
]
