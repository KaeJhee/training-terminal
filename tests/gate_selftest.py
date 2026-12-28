#!/usr/bin/env python3
"""Offline self-test of tests/cpp_compile_gate.py (HIP paths) and of the CI
`hip` job's text. No compiler and no network: a fake backend stands in for
amdclang++ and reads error markers out of the snippets.

Each case is a regression test for a finding of the A4 verification round
(HIP-SPEC 7.1 / 7.8). Run: python3 tests/gate_selftest.py
"""

import contextlib
import io
import json
import re
import sys
import shutil
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tests'))
import cpp_compile_gate as gate  # noqa: E402

CI = (ROOT / '.github' / 'workflows' / 'ci.yml').read_text(encoding='utf-8')
TEMPLATE = ROOT / 'src' / 'index.template.html'
SELFTEST_BANK = ROOT / 'tests' / 'hip_gate_selftest.json'

HDR_ERR = ('/opt/rocm/include/hip/amd_detail/amd_warp_sync_functions.h:205:3: error: '
           'static assertion failed due to requirement')


class FakeBackend:
    """Markers in a snippet: FAKE_ERR fails every pass; FAKE_HDR gives a
    header error with a `requested here` note on the snippet's line;
    FAKE_HOST fails unless the pass is --cuda-device-only."""
    cid = 'fake'

    def __init__(self, track, exe=None):
        self.calls = 0

    def version(self):
        return 'fake backend'

    def compile(self, source, flags):
        self.calls += 1
        errs = []
        parts = re.split(r'^#line 1 "([^"]+)"\n', source, flags=re.M)
        for name, body in zip(parts[1::2], parts[2::2]):
            if name == 'gate_tu':
                continue
            for i, line in enumerate(body.split('\n'), 1):
                if 'FAKE_ERR' in line:
                    errs.append('%s:%d:5: error: use of undeclared identifier \'FAKE_ERR\'' % (name, i))
                if 'FAKE_HDR' in line:
                    errs.append(HDR_ERR)
                    errs.append('%s:%d:5: note: in instantiation of function template '
                                'specialization requested here' % (name, i))
                if 'FAKE_HOST' in line and '--cuda-device-only' not in flags:
                    errs.append('%s:%d:5: error: reference to __device__ function in __host__ '
                                'function' % (name, i))
        return {'ok': not errs, 'stderr': '\n'.join(errs), 'timed_out': False}


class FailAll(FakeBackend):
    def compile(self, source, flags):
        self.calls += 1
        return {'ok': False, 'stderr': 'x.hip:1:1: error: everything fails', 'timed_out': False}


def run(*argv):
    """Run the gate's main() with the fake backend: (exit code, stdout, stderr)."""
    gate.problems_early.clear()
    gate.LocalBackend = FakeBackend
    out, err = io.StringIO(), io.StringIO()
    old = sys.argv
    sys.argv = ['cpp_compile_gate.py'] + list(argv)
    try:
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            try:
                rc = gate.main()
            except SystemExit as e:
                rc = e.code
    finally:
        sys.argv = old
    if isinstance(rc, str):
        err.write(rc)
        rc = 1
    return rc, out.getvalue(), err.getvalue()


def problems_of(out):
    """The item lines of the PROBLEMS section (two-space indent)."""
    if 'PROBLEMS (' not in out:
        return []
    sec = out.split('PROBLEMS (', 1)[1].split('\n', 1)[1]
    return [l for l in sec.splitlines() if l.startswith('  ') and not l.startswith('      ')]


def q(qid, structure, reject=(), decl_types=None, ctx=None):
    return {'id': qid, 'ctx': ctx or {'kind': 'fn', 'sig': 'void _q()'}, 'structure': structure,
            'structure_alts': [], 'accept': [], 'reject': list(reject),
            'decl_types': decl_types or {}}


TRACKS_PRE = "  const TRACKS        = ['python', 'sql', 'javascript', 'rust', 'cpp', 'cuda'];\n"
TRACKS_POST = "  const TRACKS        = ['python', 'sql', 'javascript', 'rust', 'cpp', 'cuda', 'hip'];\n"

FAILS = []
CASES = 0


def check(label, cond, detail=''):
    global CASES
    CASES += 1
    if not cond:
        FAILS.append('%s%s' % (label, (': ' + detail) if detail else ''))


def main():
    tmp = Path(tempfile.mkdtemp(prefix='gate_selftest_'))
    try:
        return run_all(tmp)
    finally:
        # Verifier NEW-5: no temp dir left behind.
        shutil.rmtree(tmp, ignore_errors=True)


def run_all(tmp):

    def write(name, text):
        p = tmp / name
        p.write_text(text, encoding='utf-8', newline='\n')
        return str(p)

    def bank(name, questions):
        return write(name, json.dumps({'hip': questions}))

    # ---- M1 (both verifiers): a missing or misspelt HIP marker must not
    # pass silently once lane A0 has put 'hip' into TRACKS.
    t_pre = write('pre.html', TRACKS_PRE)
    rc, out, err = run('--track', 'hip', '--template', t_pre, '--codegen')
    check('M1 pre-A0 template: notice, exit 0', rc == 0 and "TRACKS has no 'hip'" in out, out + err)
    t_post = write('post.html', TRACKS_POST)
    rc, out, err = run('--track', 'hip', '--template', t_post, '--codegen')
    check('M1 TRACKS has hip, no markers: error', rc not in (0, None) and 'no HIP_QUESTIONS_BEGIN' in err,
          '%r %s %s' % (rc, out, err))
    t_typo = write('typo.html', TRACKS_POST + '/* HIP_QUESTION_BEGIN */ "hip": {} /* HIP_QUESTIONS_END */\n')
    rc, out, err = run('--track', 'hip', '--template', t_typo, '--dry-run')
    check('M1 misspelt marker: error', rc not in (0, None) and 'no HIP_QUESTIONS_BEGIN' in err,
          '%r %s %s' % (rc, out, err))
    t_readme = write('README.md', '# not the template\n')
    rc, out, err = run('--track', 'hip', '--template', t_readme, '--codegen')
    check('M1 file with no TRACKS: error', rc not in (0, None) and 'no `const TRACKS`' in err,
          '%r %s %s' % (rc, out, err))
    t_empty = write('empty.html', TRACKS_POST + '/* HIP_QUESTIONS_BEGIN */ "hip": {} /* HIP_QUESTIONS_END */\n')
    rc, out, err = run('--track', 'hip', '--template', t_empty, '--codegen')
    check('M1 empty block after A0: notice, exit 0',
          rc == 0 and 'HIP_QUESTIONS block is empty' in out, out + err)
    block = json.dumps({'introductory': [q('hip_intro_01', 'int a = 1;')]})
    t_q = write('q.html', TRACKS_POST + '/* HIP_QUESTIONS_BEGIN */ "hip": %s /* HIP_QUESTIONS_END */\n' % block)
    rc, out, err = run('--track', 'hip', '--template', t_q, '--codegen')
    check('M1 template with a question compiles it', rc == 0 and 'track hip, 1 questions' in out
          and 'COMPILE GATE GREEN (hip).' in out, out + err)
    rc, out, err = run('--track', 'cpp', '--template', t_pre, '--dry-run')
    check('M1 cpp without markers still an error', rc not in (0, None) and 'CPP_QUESTIONS_BEGIN' in err)
    rc, out, err = run('--track', 'hip', '--dry-run')
    check('M1 repo template (any phase): exit 0', rc == 0, out + err)
    # The CI guards use the same signal as the gate.
    m = re.search(r'grep -qE "(const TRACKS[^"]*)" src/index.template.html', CI)
    check('M1 CI guard greps TRACKS', m is not None)
    if m:
        ere = m.group(1)  # the ERE also reads as a Python regex
        for text in (TRACKS_PRE, TRACKS_POST, TEMPLATE.read_text(encoding='utf-8')):
            same = bool(re.search(ere, text)) == ('hip' in (gate.template_tracks(text) or ()))
            check('M1 CI TRACKS grep agrees with the gate', same, ere)
    hip_job = CI.split('\n  hip:\n', 1)[1]
    check('M1 CI: no marker-based skip', 'HIP_QUESTIONS_BEGIN' not in hip_job)
    check('M1 CI: missing redteam_hip.json after A0 is an error',
          "TRACKS has 'hip' but tests/redteam_hip.json is missing" in hip_job)
    check('M1 CI: warns when the template has no HIP questions', 'no hip questions' in hip_job)

    # ---- M2 (verifier 2): --codegen runs in the committed job on every push.
    sb = json.loads(SELFTEST_BANK.read_text(encoding='utf-8'))['hip']
    fails_in = {r.get('fails_in') for x in sb for r in x['reject']}
    check('M2 self-test bank has device and host fails_in rejects', {'device', 'host'} <= fails_in)
    check('M2 self-test bank ids unique', len({x['id'] for x in sb}) == len(sb))
    check('M2 CI runs the self-test bank with --codegen',
          '--bank tests/hip_gate_selftest.json' in hip_job and '--track hip --codegen' in hip_job)
    check('M2 CI fails if the device pass compiled nothing', 'codegen-dev compile +[1-9]' in hip_job)
    rc, out, err = run('--track', 'hip', '--bank', str(SELFTEST_BANK), '--dry-run')
    check('M2 self-test bank collects', rc == 0 and re.search(r'^\d+ snippets$', out, re.M), out + err)

    # ---- verifier 1 m2: --only that matches nothing exits 2.
    b1 = bank('b1.json', [q('hip_intro_01', 'int a = 1;')])
    rc, out, err = run('--track', 'hip', '--bank', b1, '--only', 'hip_intro_1', '--dry-run')
    check('v1 m2 unknown --only id: exit 2', rc == 2 and 'no question with id hip_intro_1' in err,
          '%r %s %s' % (rc, out, err))
    rc, out, err = run('--track', 'hip', '--bank', b1, '--only', 'hip_intro_01', '--dry-run')
    check('v1 m2 known --only id still works', rc == 0 and 'hip_intro_01.0' in out)

    # ---- verifier 1 m3: every decl_types deduce gives a check or a problem.
    cases = {
        'typo': (q('hip_intro_01', 'int a = 1;', decl_types={'zz': {'deduce': 'int prvalue'}}),
                 'no declaration of `zz`'),
        'item': (q('hip_intro_01', 'int a = 1;', decl_types={'a': {'deduce': 'int prvalue'}},
                   ctx={'kind': 'item'}), "ctx.kind is 'item'"),
        'unparsable': (q('hip_intro_01', 'int a = 1;', decl_types={'a': {'deduce': 'unsigned'}}),
                       "'unsigned' is not"),
    }
    for label, (question, phrase) in cases.items():
        b = bank('dt_%s.json' % label, [question])
        rc, out, err = run('--track', 'hip', '--bank', b, '--dry-run')
        check('v1 m3 deduce %s: noted in the dry-run' % label, 'PROBLEM: ' in out and phrase in out, out)
        rc, out, err = run('--track', 'hip', '--bank', b)
        check('v1 m3 deduce %s: gate fails' % label,
              rc == 1 and any(phrase in p for p in problems_of(out)), out)
    b = bank('dt_ok.json', [q('hip_intro_01', 'int a = 1;', decl_types={'a': {'deduce': 'int prvalue'}})])
    rc, out, err = run('--track', 'hip', '--bank', b, '--dry-run')
    check('v1 m3 good deduce: a check, no problem', 'check after the key' in out and 'PROBLEM' not in out, out)
    b = bank('dt_for.json', [q('hip_intro_01', 'for (int i = 0; i < 3; ++i) {}',
                               decl_types={'i': {'deduce': 'int prvalue'}})])
    rc, out, err = run('--track', 'hip', '--bank', b, '--dry-run')
    check('v1 m3 for-init deduce: a note, no problem', 'for-init' in out and 'PROBLEM' not in out, out)

    # ---- re-verify NEW-1: every declaration of a deduce name is handled,
    # not only the first one (a for-init must not hide a later declaration).
    b = bank('dt_forthen.json', [q('hip_intro_01', 'for (int i = 0; i < 3; ++i) {}\nint i = 5;\n(void)i;',
                                   decl_types={'i': {'deduce': 'int prvalue'}})])
    rc, out, err = run('--track', 'hip', '--bank', b, '--dry-run')
    check('NEW-1 for-init then a declaration: note and a check',
          'for-init' in out and 'check after the key' in out and '"deduce i"' in out
          and 'PROBLEM' not in out, out)
    b = bank('dt_dup.json', [q('hip_intro_01', 'int a = 1;\n{ int a = 2; (void)a; }\n(void)a;',
                               decl_types={'a': {'deduce': 'int prvalue'}})])
    rc, out, err = run('--track', 'hip', '--bank', b, '--dry-run')
    check('NEW-1 shadowed declaration: two checks',
          'check after the key' in out and 'check after the nested declaration of `a`' in out
          and 'PROBLEM' not in out, out)
    b = bank('dt_dup2.json', [q('hip_intro_01', 'int a = 1;\n{ int a{2, 3}; }',
                                decl_types={'a': {'deduce': 'int prvalue'}})])
    rc, out, err = run('--track', 'hip', '--bank', b, '--dry-run')
    check('NEW-1 a bad later declaration is still a problem',
          'check after the key' in out and 'PROBLEM: ' in out and '2 initialisers' in out, out)

    # ---- re-verify NEW-2: a non-string deduce is a problem, not a traceback.
    b = bank('dt_nonstr.json', [q('hip_intro_01', 'int a = 1;', decl_types={'a': {'deduce': 5}})])
    rc, out, err = run('--track', 'hip', '--bank', b, '--dry-run')
    check('NEW-2 non-string deduce: noted in the dry-run',
          'Traceback' not in err and 'PROBLEM: ' in out and '5 is not' in out, out + err)
    rc, out, err = run('--track', 'hip', '--bank', b)
    check('NEW-2 non-string deduce: gate fails', rc == 1 and any('5 is not' in p for p in problems_of(out)),
          out + err)

    # ---- verifier 1 n2: a key that fails the syntax check is reported once.
    b = bank('broken.json', [q('hip_intro_01', 'int a = 1;'), q('hip_intro_02', 'int b = FAKE_ERR;')])
    rc, out, err = run('--track', 'hip', '--bank', b, '--codegen')
    mine = [p for p in problems_of(out) if p.startswith('  hip_intro_02 ')]
    check('v1 n2 broken key: one problem, not three', rc == 1 and len(mine) == 1, out)
    check('v1 n2 codegen says what it skipped', '1 skipped: failed the syntax check' in out, out)

    # ---- verifier 1 n3: a header error keeps the snippet's `requested here` note.
    b = bank('hdr.json', [q('hip_intro_01', 'int a = 1; // FAKE_HDR')])
    rc, out, err = run('--track', 'hip', '--bank', b)
    check('v1 n3 header error shows the snippet line',
          rc == 1 and 'amd_warp_sync_functions.h:205' in out
          and re.search(r'^      hip_intro_01\.0:\d+:5: note: .*requested here', out, re.M), out)
    # cpp / cuda attribution is unchanged (no note appended).
    got = gate.attribute(HDR_ERR + '\nx.0:1:5: note: in instantiation requested here', {'x.0'})
    check('v1 n3 cpp/cuda attribution unchanged', got == {}, repr(got))

    # ---- fails_in: a host-only error is caught in the host pass only.
    b = bank('host.json', [q('hip_intro_01', 'int a = 1;', reject=[
        {'input': 'int b = 2; // FAKE_HOST', 'compiles': False, 'why': 'host', 'fails_in': 'host'},
        {'input': 'int c = 3; // FAKE_HOST', 'compiles': True, 'why': 'device',
         'intentional': 'compiles in the device pass', 'fails_in': 'device'}])])
    rc, out, err = run('--track', 'hip', '--bank', b)
    check('fails_in host / device passes', rc == 0, out)

    # ---- verifier 1 n6 / verifier 2 n4: --fixtures --dry-run stops after the table.
    rc, out, err = run('--track', 'hip', '--fixtures', '--dry-run', '--bank', b1)
    nfiles = len({r[0] for r in gate.FIXTURES})
    check('n6 fixtures dry-run lists rows over files and stops',
          rc == 0 and out.rstrip().endswith('%d fixture rows over %d files' % (len(gate.FIXTURES), nfiles))
          and 'snippets' not in out, out)
    rc, out, err = run('--track', 'hip', '--fixtures', '--dry-run', '--codegen', '--bank', b1)
    check('n6 fixtures dry-run with --codegen continues into the bank',
          rc == 0 and re.search(r'^\d+ snippets$', out, re.M) is not None, out)

    # ---- verifier 2 n8: an exit-status mismatch does not also report a
    # confusing "first warning None" line.
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        probs = gate.run_fixtures(FailAll('hip'), gate.Cache(None), 1, False)
    # A row that expects exit 0 and a warning (h22, h23, h29).
    warn_rows = [r[0] for r in gate.FIXTURES if r[2] == 0 and r[3]]
    hit = [p for p in probs if warn_rows and p.startswith('fixture %s:' % warn_rows[0])]
    check('v2 n8 exit mismatch message',
          hit and 'exit status 1, expected 0; first diagnostic' in hit[0], repr(hit))
    check('v2 n8 no "None does not contain"', not any('None does not contain' in p for p in probs))
    check('n6 fixtures banner counts rows over files', ' rows over ' in buf.getvalue())

    # ---- verifier 1 n1: the comments match the CI finding.
    src = (ROOT / 'tests' / 'cpp_compile_gate.py').read_text(encoding='utf-8')
    check('v1 n1 no stale "misses host warpSize" claim', '-fsyntax-only misses host warpSize' not in src)
    check('v1 n4 -O difference documented', 'No -O level is pinned' in src)

    # ---- verifier 2 minors and nits: the hip job's text.
    probe = hip_job.split('- name: Header probe', 1)[1].split('\n      - name:', 1)[0]
    check('v2 m2 job permissions read-only', '    permissions:\n      contents: read\n' in hip_job)
    check('v2 m2 checkout without persisted credentials', 'persist-credentials: false' in hip_job)
    check('v2 m3 apt retries', hip_job.count('-o Acquire::Retries=3') == 2)
    check('v2 m3 key download retries, also on server errors',
          'wget -q --tries=6' in hip_job and '--retry-on-http-error=429,500,502,503,504' in hip_job)
    check('v2 m5 probe ERR trap', "trap 'echo \"::error title=hip header probe::" in probe)
    check('v2 m5 trap cleared before set +e',
          'trap - ERR' in probe and probe.index('trap - ERR') < probe.index('set +e'))
    check('v2 n1 one grep per macro',
          'for mac in hipLaunchKernelGGL HIP_SYMBOL HIP_KERNEL_NAME; do' in probe
          and "for fn in 'hipMemcpyToSymbol' 'hipMallocManaged('; do" in probe)
    check('NEW-3 a missing header fact is named in its annotation',
          "no '#define $mac' in amd_hip_runtime.h" in probe and "no '$fn' in hip_runtime_api.h" in probe
          and 'fails on its own line' not in probe)
    check('v2 n2 every amdrocm package at the pin', 'is not at $ROCM_VER' in hip_job
          and '*"=$ROCM_VER" | *=) ;;' in hip_job)
    check('v2 n3 no unused AMDCLANG export', 'AMDCLANG=' not in hip_job)
    check('v2 n5 gate runs after a red fixture step',
          hip_job.count("if: ${{ !cancelled() && steps.rocm.outcome == 'success' && matrix.part == 'questions' }}") == 3
          and hip_job.count("if: ${{ !cancelled() && steps.rocm.outcome == 'success' && matrix.part == 'book' }}") == 1
          and hip_job.count("if: ${{ !cancelled() && matrix.part == 'questions' }}") == 2)
    check('v5 the two parts of the hip job are both on', 'part: [questions, book]' in hip_job)
    check('v2 n6 annotations escape %', hip_job.count('gsub(/%/, "%25"') >= 4
          and hip_job.count("sed 's/%/%25/g;") == 5)

    if FAILS:
        print('gate self-test: %d of %d checks FAILED' % (len(FAILS), CASES))
        for f in FAILS:
            print('  FAIL ' + f[:2000])
        return 1
    print('gate self-test: %d checks passed' % CASES)
    return 0


if __name__ == '__main__':
    sys.exit(main())
