This message comes from the app, not from the user.

## Board
6 block(s) (1 waiting, 1 invalid, 1 failed, 1 unevaluated, 1 stale), 5 link(s), 1 stack(s).

### Blocks
- wide "wide" <blockr.core::subset_block> [failed] [✖ 1 error, ⚠ 2 warnings] <- data: iris (l2)
- plot "plot" <blockr.core::scatter_block> [invalid] <- data: iris (l5)
- head "head" <blockr.core::head_block> [stale] <- data: iris (l1)
- iris "iris" <blockr.core::dataset_block> [ℹ 1 message]
- bind "bind" <blockr.core::rbind_block> [unevaluated] <- head (l3), wide (l4)
- joined "joined" <blockr.core::merge_block> [waiting]
### Stacks
- s1 "Input": iris, head
### Dock (id: blockr.dock::dock_plugin)
The active view is Analysis (id: v1).
- Analysis (id: v1): iris, head, plot, blockr.assistant::assistant_plugin, blockr.dag::dag_plugin
- Overview (id: v2): empty

## Focus
These blocks are on screen:
- iris
- plot
These plugins are on screen:
- DAG (id: blockr.dag::dag_plugin)
Block head has focus.