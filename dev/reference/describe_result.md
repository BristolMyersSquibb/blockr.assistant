# Describe a block result for the LLM

Generic behind what the assistant tells the model about a block's
result. R answers the assistant's request `describe_result` through it.
The tool `get_block_result` and the review of an edit send that request.
The default method delegates to
[`btw::btw_this()`](https://posit-dev.github.io/btw/reference/btw_this.html).
A package contributing an unusual result type can add a method to
describe it directly, in blockr terms, instead of supplying a
[`btw::btw_this()`](https://posit-dev.github.io/btw/reference/btw_this.html)
method.

## Usage

``` r
describe_result(x, ...)

# Default S3 method
describe_result(x, ...)

# S3 method for class 'evaluate_evaluation'
describe_result(x, ...)

# S3 method for class 'recordedplot'
describe_result(x, ...)

# S3 method for class 'captured_plot'
describe_result(x, ...)

# S3 method for class 'ggplot'
describe_result(x, ...)

# S3 method for class 'source'
describe_result(x, ...)

# S3 method for class 'condition'
describe_result(x, ...)
```

## Arguments

- x:

  A block result (any R object).

- ...:

  Passed on to methods (e.g.
  [`btw::btw_this()`](https://posit-dev.github.io/btw/reference/btw_this.html)).

## Value

Character vector of lines; the caller collapses with
`paste(collapse = "\n")`.

## Details

Methods for plots ship here, since the default describes none. A block
that draws a ggplot returns the ggplot. A block whose expression draws a
base plot returns a `captured_plot`, which
[`blockr.core::capture_plot()`](https://bristolmyerssquibb.github.io/blockr.core/reference/new_plot_output.html)
makes. The default prints either, which draws the plot on a new device,
and writes nothing. A block that evaluates its expression with
[`evaluate::evaluate()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/evaluate.r-lib.org/reference/evaluate.md)
returns an evaluation, which may hold recordings. The default writes
their display list, a list of graphics primitives rather than a
description of the chart. The methods name the class, count the
recordings, and say when a block evaluated without drawing. None of them
describes the chart itself: the request `inspect_results` draws it on a
device.

The
[`evaluate::evaluate()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/evaluate.r-lib.org/reference/evaluate.md)
method describes each component through the generic rather than reading
the container as one shape, so an evaluation mixing plots with output
and conditions is handled by whatever methods exist for its parts –
including ones another package adds. That is what keeps a warning's
message from being reduced to a count of warnings. To describe a whole
result differently, give it a class of its own and register a method on
that, which takes precedence over all of these.

Methods need not bound their output or guard their own errors: the
internal `summarise_result()` wrapper caps the text before it reaches
the prompt and turns a failed description into a surfaced error message.
It is what the request `describe_result` calls.
