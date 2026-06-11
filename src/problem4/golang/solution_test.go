package problem4

import "testing"

func TestSumToN(t *testing.T) {
	tests := []struct {
		n      int
		expect int
	}{
		{0, 0},
		{1, 1},
		{5, 15},
		{10, 55},
		{100, 5050},
	}

	for _, tc := range tests {
		resA := sum_to_n_a(tc.n)
		resB := sum_to_n_b(tc.n)
		resC := sum_to_n_c(tc.n)

		if resA != tc.expect {
			t.Errorf("sum_to_n_a(%d) = %d; expect %d", tc.n, resA, tc.expect)
		}
		if resB != tc.expect {
			t.Errorf("sum_to_n_b(%d) = %d; expect %d", tc.n, resB, tc.expect)
		}
		if resC != tc.expect {
			t.Errorf("sum_to_n_c(%d) = %d; expect %d", tc.n, resC, tc.expect)
		}
	}
}
