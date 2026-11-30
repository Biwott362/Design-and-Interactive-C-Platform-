import pytest

from app.content import ContentError, load_modules, validate_trace


def test_content_files_are_valid():
    modules = load_modules()
    assert len(modules) == 6
    assert modules[0]["lesson"] is not None


def program(*steps, code=("int age = 20;", "age = 21;", "cout << age;")):
    return {"code": list(code), "steps": list(steps)}


def step(line, action, explanation="x", **fields):
    return {"line": line, "action": action, "explanation": explanation, **fields}


@pytest.mark.parametrize(
    "bad",
    [
        program(step(2, "assign", name="age", value="21")),  # assign before declare
        program(step(1, "declare", name="age", type="int", value="1.5")),  # wrong literal
        program(step(1, "declare", name="age", type="double", value="20")),  # line declares int
        program(step(9, "declare", name="age", type="int", value="20")),  # line out of range
        program(step(1, "declare", name="age", type="int", value="20"), step(1, "declare", name="age", type="int", value="20")),
        program(step(1, "output", text="20")),  # line has no cout
    ],
)
def test_invalid_trace_programs_are_rejected(bad):
    with pytest.raises(ContentError):
        validate_trace(bad, "test")


def test_valid_trace_program_passes():
    validate_trace(
        program(
            step(1, "declare", name="age", type="int", value="20"),
            step(2, "assign", name="age", value="21"),
            step(3, "output", text="21"),
        ),
        "test",
    )
