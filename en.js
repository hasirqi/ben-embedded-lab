const homeEN=`Engineering notes
Lab
About
Automotive
Engineering notes
I’m Ben, an embedded software engineer in Japan. I write about translating requirements into code, reading waveforms and verifying behavior.
Explore the PWM lab
Software
V-model
Follow one heater protection example from requirements to verification. Choose a stage to examine its evidence.
Selected notes
Why measure current after switching a heater off?
I plot the switching command and ADC sample on one timeline. During conduction I check load current. After switch-off I check whether the reading returns to the expected baseline.
If the first reading is high but the next settles, I compare the switching edge, sample trigger and conversion completion. Sensor response and filter delay can explain the difference. One high reading cannot establish a switch failure.
How can a LIN trace demonstrate no response?
If a node should ignore a malformed frame, I first establish a valid response, change only the field under test and restore the original frame. I annotate the request, expected response window and bus activity in all three traces.
If the valid controls also fail, I check supply, scheduling and logging filters. I verify that the bus actually carried the intended stimulus before judging the result.
How do you cover an if without an else?
For a single decision if (temp > 80) stop(); an input of 81 executes stop() but exercises only one of two outcomes. Adding 80 covers the false outcome too.
Is the requirement above 80 or at least 80? Inputs 79 and 81 can cover both outcomes while missing a wrong comparison at 80.
PWM sampling lab
Hold the sample at 300 μs. Reduce the duty cycle until the falling edge crosses the sample and the signal reads low.
This illustration uses a 500 μs period and a 10 μs observation band on each side of an edge. These are example values.
Reset
Duty cycle
Sample time
About Ben
I moved from printer development into automotive instrumentation and began developing vehicle coolant heater controls in 2022. I work on requirements, detailed design, implementation and test reviews, and support Automotive SPICE practices across teams in China and Japan.
Back to top`.split('\n')
const enData=`Software requirements analysis
System requirements and architecture, hardware constraints, release scope
Agreed functional and quality requirements with priorities and feasibility findings
Requirements baseline, impact analysis, allocation and trace records
Are triggers, units and observable boundaries explicit?
Can timing, hardware and invalid inputs affect feasibility?
Identify each source, derived rationale and observable criterion.
Resolve conflicts with system requirements and architecture. Communicate impacts.
Allocation
Analysis
Requirement
R-01 · Within 20 ms of the first valid temperature update at or above 80 °C, write zero to the heater request. Measure the software output, not physical current.
#
Software architecture
Software requirements, platform and resource limits
Component responsibilities, interfaces, runtime behavior and budgets
Architecture views, interface contracts, sequences and decision log
Who produces each value and what happens if it is stale?
How were worst-case latency, CPU, RAM and stack estimated?
Trace requirements to the design in both directions and reconcile units and rates.
Show timing and resource margins or authorized deviations. Share the design.
Input
Protection
Arbitration
A-01 · Allow 8 ms for protection and 7 ms for arbitration. Of 20 ms, 5 ms remains. Check that scheduling waits are included.
#
Detailed design and unit construction
Architecture, allocated requirements, interfaces, coding rules and build options
Unit behavior, data and matching implementation
Detailed design, state transitions, function contracts, source and build record
Check ranges, scaling, overflow, initialization and error handling.
Can interrupt order change shared data?
Reconcile requirements, architecture, detailed design and code.
Rebuild with agreed options. Identify reviewed revisions and issue dispositions.
Valid input
Compare
Flag
U-01 · At 0.1 °C per count, tempRaw >= 800 must set protection. Define invalid values separately.
#
Software unit verification
Unit design, source revision, rules, environment and change set
Evidence of conformance, coverage, exceptions and risks
Unit measures, regression selection, stubs, static analysis, logs and coverage
Are expected values derived independently? Can a stub hide errors?
Was the false path exercised? Are exclusions justified?
Link units, selected measures and results in both directions.
Apply project coverage criteria. Share findings and approved deviations.
Unit design
Boundary test
Compare
UT-01 · Independent inputs 799, 800 and 801 should produce 0, 1 and 1. Inputs 799 and 801 alone miss a strict comparison defect even with full branch coverage.
#
Component and integration verification
Architecture, detailed design, built units, interface dependencies and integration order
Verified component behavior and interactions in integrated software
Integration plan, build manifest, component and integration measures, traces and report
Does each component meet its behavior contract? Do data and control flow match the design?
Check startup order, latency, timeouts and remaining stubs.
Reproduce each step with its versions, entry and exit conditions and selection rationale.
Distinguish component evidence from interaction evidence and trace both to design.
Component
Integration
Interaction
IT-01 · Verify the protection flag at 800, then connect arbitration with a nonzero request. Observe propagation and priority.
#
Software verification
Software requirements baseline, integrated build, release, environment and regression rules
Evidence of compliance and unresolved release risks
Measures, coverage matrix, environment, captures, defects and regression summary
Are timing probes and precision adequate?
Can each capture identify a build and original record?
Link requirements, measures and results. Explain omitted and repeated tests.
Apply agreed criteria. Resolve blockers or document authorized exceptions and communicate risks.
Requirement
Full build
Verdict
ST-01 · A valid update at 100 ms and a zero request at 118 ms give 18 ms. With total uncertainty of 1 ms the upper bound is 19 ms. Check other scheduling phases.`.split('\n#\n')
const enBP=`Identify R-01 trigger, output, clock boundaries and performance limit.
Check functional grouping, priority and release scope.
Calculate feasibility from task periods and worst waits. Resolve conflicts.
Record effects on drivers, diagnostics and communication.
Trace both system requirements and architecture. Verify equality and timing semantics.
Check agreement, version and distribution to verification staff.
“Stop immediately” needs a threshold, validity, time origin and distinction between current and software request.
#
Identify writers and readers of temperature, validity and protection.
Walk through startup, running and timeout sequences across tasks.
Compare polling and events for timing, CPU and stack cost.
Trace R-01 to both components and account for the whole latency.
Check that both interface owners and integration received the agreed revision.
A block diagram alone cannot demonstrate behavior after a missed update. Request a worst-phase trace and resource budget.
#
Compare prototypes, signs, ranges, scaling, invalid codes and return values.
Walk through invalidity and recovery, including flag reset and call order.
Verify source selection, macros, build options and coding conventions.
Trace architecture and requirements through detailed design to the built function.
Match commit, design version and handover so unit verification can rebuild.
Explain why 80 °C becomes 800 and how invalid values are handled.
#
Inspect starting state, stubs, inputs, oracle, verdict rules and static analysis settings.
Identify changed functions and callers. Explain reruns and exclusions.
Compare isolated 799, 800 and 801 logs. Inspect the coverage denominator.
Trace unit design to measures and execution IDs back to source.
Reconcile pass, fail, blocked and skipped counts. Share deviations and retests.
A coverage screenshot needs branch detail and boundary results. Static analysis alone does not show execution.
#
Check connection order, interface contracts, timing, environment and step criteria.
Derive expected component outputs for valid and invalid inputs.
Check regression choices for each affected integration step.
Replace stubs progressively. Correlate sender, receiver and arbitration timestamps.
Record component inputs and outputs separately. Confirm the reason for zero.
Trace results to measures and both static and dynamic design.
Separate component and integration conclusions. Disclose remaining stubs.
A zero output alone needs a nonzero starting request and a synchronized trace that rules out competing limits.
#
Specify probes, resolution, environment, stop and verdict criteria.
Justify boundary, negative, performance and regression coverage for the release.
Identify build, calibration and clocks. Recalculate worst response across phases.
Trace R-01 to measures and results and a failure back to its baseline.
Report gaps, residual risk, retests and outstanding issues to release owners.
A screenshot without a time base needs raw data and channel definitions. With 20 ±1 ms an upper-bound rule cannot establish compliance.`.split('\n#\n')
