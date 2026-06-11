var sum_to_n_a = function(n) {
    // Iterative approach using a simple for loop
    let sum = 0;
    for (let i = 1; i <= n; i++) {
        sum += i;
    }
    return sum;
};

var sum_to_n_b = function(n) {
    // Mathematical approach using the arithmetic progression formula: n * (n + 1) / 2
    return (n * (n + 1)) / 2;
};

var sum_to_n_c = function(n) {
    // Recursive approach
    if (n <= 0) return 0;
    return n + sum_to_n_c(n - 1);
};
