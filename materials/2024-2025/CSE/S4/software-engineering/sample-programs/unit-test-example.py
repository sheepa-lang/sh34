# DEMONSTRATION MATERIAL - original sample, not official VJCET or university material.
import unittest


def grade(marks):
    if not 0 <= marks <= 100:
        raise ValueError("marks must be between 0 and 100")
    return "Pass" if marks >= 40 else "Fail"


class GradeTests(unittest.TestCase):
    def test_boundary_pass(self):
        self.assertEqual(grade(40), "Pass")

    def test_boundary_fail(self):
        self.assertEqual(grade(39), "Fail")

    def test_invalid(self):
        with self.assertRaises(ValueError):
            grade(101)


if __name__ == "__main__":
    unittest.main()
