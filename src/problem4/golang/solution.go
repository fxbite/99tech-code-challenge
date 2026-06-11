package problem4

// sum_to_n_a is the iterative approach using a simple for loop.
// Time Complexity: O(n)
// Space Complexity: O(1)
func sum_to_n_a(n int) int {
	sum := 0
	for i := 1; i <= n; i++ {
		sum += i
	}
	return sum
}

// sum_to_n_b is the mathematical formula approach (Gauss's formula).
// Time Complexity: O(1)
// Space Complexity: O(1)
func sum_to_n_b(n int) int {
	return n * (n + 1) / 2
}

// sum_to_n_c is the recursive approach.
// Time Complexity: O(n)
// Space Complexity: O(n) due to the call stack size
func sum_to_n_c(n int) int {
	if n <= 0 {
		return 0
	}
	return n + sum_to_n_c(n-1)
}
