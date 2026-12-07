from pathlib import Path
import json
questions=[]
for filename in ['f','p']:
    for line in Path(f'source/{filename}.bank').read_text().splitlines():
        if line.startswith('#'):
            domain=line[1:]
            continue
        if not line.strip():
            continue
        parts=line.split('|',1)
        question,rest=parts
        correct_count=2 if '[Select two]' in question else 1
        if correct_count==2:
            c,tail=rest.split('||',1)
            correct=[c,tail.split('|',1)[0]]
            tail=tail.split('|',1)[1]
            distract,rationale=tail.rsplit('|',1)
            wrong=distract.split('||')
        else:
            *choices,rationale=rest.split('|')
            correct=choices[:1]
            wrong=choices[1:]
        assert len(correct+wrong)==4,(question,correct,wrong)
        questions.append(dict(id=f'q{len(questions)+1}',domain=domain,prompt=question,correct=correct,wrong=wrong,why=rationale))
assert len(questions)==130
assert len(set(x['prompt'] for x in questions))==130
Path('dist/bank.js').write_text('const questions='+json.dumps(questions,ensure_ascii=False,separators=(',',':'))+';\n')
