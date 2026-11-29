# Full leaf manifest delta — DEC-339 / DEC-362
Date: 2026-11-28 ET. Direct GitHub recursive Git tree reads; all three manifests returned truncated=false. Comparison includes all non-tree paths, exact mode and blob/commit IDs, including archive and historical evidence. No heuristic rename pairing required: A/D pairs are reported literally. No executable validation.
Master 08cb4a2a861f4fd697fca1c740c03b6671668715 / 97f77d05dd354f1c81f5394d2cda0ffcd82e2438 → accepted source b40c7b914dc24410c73e7bf04f791231130831e9 / 12b4250a590fedee5640517d7bc2e72ab7444347.
326 changed paths: 230 added, 96 modified, 0 deleted.
## Qualified source delta
| Path | Change | Before mode/blob | After mode/blob |
|---|---|---|---|
| `archive/2026-11-25-state-backup/current-state.yaml` | A | — | 100644 b12261d5d5a6ddcf34aa3b7bd8bb9c0b88391956 |
| `dev/README.md` | M | 100644 3a1a4d6e347a664232a99f22f292fb94a7db6b78 | 100644 e210c9cedca7c57d263293fc35ec188486c4e084 |
| `dev/_ca-output.md` | M | 100644 c9d41b072081d85d95af8c7e292464263280a058 | 100644 85929514226d95b2bfa524735655b4da1887e2a3 |
| `dev/authority/decision-register.yaml` | M | 100644 a8e2c9313f5c18e5a3f211a5166df0daaf3767d8 | 100644 39950878d706befa581ec657cfc364867bffc3a5 |
| `dev/planning/01-target-system/bvp-subsystem-specification.md` | M | 100644 8ff294c06416aa0aa93380ede5fe7a109bec5426 | 100644 5f6094f0b1889c3a66eb84100818d144d1d16451 |
| `dev/planning/01-target-system/requirement-traceability.md` | M | 100644 de7d87037f79cb259f0a66be4a02f49239b4878b | 100644 038ebfacd12293394e7f8a8e822fd2fffd267e20 |
| `dev/planning/01-target-system/target-system-specification.md` | M | 100644 52d43850e658888ce4edf0d45205e06410aebadf | 100644 cdf0516396f61a1f45df5084a3b3a7234062c574 |
| `dev/planning/02-workstreams/00-INDEX.md` | M | 100644 9cd60e19b7fe9bd3b5178a937ce42013509c3325 | 100644 f8a5ab364db63d8a823a97a819e48d4227a6d04c |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/01-SCOPE.md` | M | 100644 2977308bdc9595bd5497b6addcc6179baa9acf39 | 100644 ac91ed24a3737ebb188f889c45f3a0eb639b8706 |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/02-ARCHITECTURE.md` | M | 100644 2138a0261859325f2a7267489da35237027e275c | 100644 9618526e5dde0469e341d2284a2f299656503e23 |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/03-BUILD-DECOMPOSITION.md` | M | 100644 8facdfd6e605ea2e2284f0570a596bd145ad1fc1 | 100644 65e58b96aaf9d67a031f1538ee90894165f98163 |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/04-VERIFICATION-PLAN.md` | M | 100644 46aa36e4262b81e449c274488bf08261543e7b2d | 100644 c81ca3c9237d7fc47c5d8eb8de07eb6c9c7c8aaf |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/tasks/dec339-storage-upgrade-interoperability-2026-11-19.md` | A | — | 100644 b93341894e5bcae00b207f523e1cc00272556a9e |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/tasks/dec339-ws02-bu02-v2-legacy-cursor-2026-11-20.md` | A | — | 100644 bbfb8bc31625a52cec6c81f3750c982ad11fa815 |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/tasks/dec339-ws02-bu03-local-hint-invalidation-2026-11-20.md` | A | — | 100644 e344dc8f2a04bcdd35a730ecfb117f66c21b0a9f |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/tasks/dec339-ws02-bu04-advisory-hint-visibility-2026-11-20.md` | A | — | 100644 65cd3f175d40c52c3ec9112ea78e0d57f98a7fcb |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/tasks/dec339-ws02-bu05-cursor-recovery-gates-2026-11-20.md` | A | — | 100644 cb1d513b7ea8e8dacbb223bc3c9a6143616b8146 |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/tasks/dec339-ws02-bu05-cursor-writer-audit-2026-11-20.md` | A | — | 100644 96f1ec04f6b8c8dabb0099b87341279da37da641 |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/tasks/dec339-ws02-bu05-r4-independent-review-2026-11-21.md` | A | — | 100644 34fb995adf520d9bd9ef48c8ca786ce6c173cab0 |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/tasks/dec339-ws02-bu05-r7-independent-review-2026-11-22.md` | A | — | 100644 af56e69bb33a98b7c18ec28e197a177754836f35 |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/tasks/dec339-ws02-bu05-r9-independent-review-2026-11-22.md` | A | — | 100644 84c2a0277f7ff24ed99040bc8e17e28e5654afe0 |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/tasks/dec339-ws02-bu06-r3-independent-review-2026-11-22.md` | A | — | 100644 454a065469a2a10ad32f72e28dbb0db5616eab22 |
| `dev/planning/02-workstreams/WS-02-sync-semantics-and-state/tasks/dec339-ws02-bu06-real-multicontext-upgrade-rollback-2026-11-22.md` | A | — | 100644 4d600cf8ddc2ad435b84c70876d2fc4ecb075372 |
| `dev/planning/02-workstreams/WS-03-google-drive-and-oauth/01-SCOPE.md` | M | 100644 efb91f442a463550808089434aa200e5d4e6ea75 | 100644 41906708843c1c89fc7e0341bfefea71b85bff58 |
| `dev/planning/02-workstreams/WS-03-google-drive-and-oauth/02-ARCHITECTURE.md` | M | 100644 4841475af7efde092c7bc2907d2a606a98f0e438 | 100644 9d63fc8a952baa03825d319f2bb42b715abd8277 |
| `dev/planning/02-workstreams/WS-03-google-drive-and-oauth/03-BUILD-DECOMPOSITION.md` | M | 100644 3e3e2607e3c09cf84c7282832470abf59aa3579a | 100644 87c533e28ac41e68deb37b947080162a579b87a8 |
| `dev/planning/02-workstreams/WS-03-google-drive-and-oauth/04-VERIFICATION-PLAN.md` | M | 100644 0a9a307908c0d18d92db083c12f672357d932a30 | 100644 c5733a77291bb8131bf282c31eb09cc22b827503 |
| `dev/planning/02-workstreams/WS-03-google-drive-and-oauth/tasks/dec339-ws03-remote-metadata-transport-2026-11-23.md` | A | — | 100644 c3c30cf1b6e295d608d23e13149b2e2070e735a8 |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/01-SCOPE.md` | M | 100644 7ce93399d1339a56a6c43085abd63e6292a7678c | 100644 1659144bedf224b0c5b13bad9464e89b3d693d9d |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/02-ARCHITECTURE.md` | M | 100644 2c183ae933a0beb95aaee6bd36f5411e9bab02af | 100644 262136f76dbeb7ebdcf39378cfac7d7dfce1d719 |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/03-BUILD-DECOMPOSITION.md` | M | 100644 195baad5c995faaae94e463a5c81a8e5802910df | 100644 dc22e248dd0b8cc591b3c5c2a4a76a0ed8ee8833 |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/04-VERIFICATION-PLAN.md` | M | 100644 db9ad3889fc276b6b3a4db11514966625b593db4 | 100644 6fe69f20b51837dd6c77b67c72e7f0ea03b548dc |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec339-dec362-final-integration-technical-plan-2026-11-25.md` | A | — | 100644 b7fbf1369c002d540f30ee9e6514f17f52f60c6f |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec339-final-integration-source-readiness-2026-11-25.md` | A | — | 100644 440be6b7631005a3364157cd6bdd5ee0be29555e |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec339-inventory-production-integration-2026-11-17.md` | A | — | 100644 c36ce64ee80d72c3ba997c96cdddae53612acba8 |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec339-step3-storage-shadow-2026-11-23.md` | A | — | 100644 ccff74d56d1b0642da9631c3f81c1bc20175e683 |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec339-step4-observation-comparison-2026-11-23.md` | A | — | 100644 f4403e843075f504172ef5bd45be3d1a7fe49959 |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec339-step5-gated-planner-cutover-2026-11-23.md` | A | — | 100644 3da2d29df926ce621923885028bb78474d9689ee |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec339-step6-bu01-f03-continuity-technical-design-2026-11-24.md` | A | — | 100644 1dd614913ae029e5c21b37980ab413863986f8ff |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec339-step6-bu01-f03-independent-review-2026-11-24.md` | A | — | 100644 c48a89f4e0642a726982b12f6dc4ee4fa987e0ed |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec339-step6-bu01-f03-pre-phxci-readiness-2026-11-24.md` | A | — | 100644 531486ce95e0e507a53565462c2b89581aacafa7 |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec339-step6-bu02-simulated-lifecycle-design-2026-11-24.md` | A | — | 100644 a133b4c982b9dcc914467f183222868fd7e55d4b |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec339-step6-metadata-bvp-2026-11-24.md` | A | — | 100644 95dc6a91448f8d3d8dd11daa1552ae1a34dfafa5 |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec362-stable-drive-id-post-phxci-independent-review-2026-11-18.md` | A | — | 100644 9872d785a496c3a15330fd5d5dcb2e9a22977bb6 |
| `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/stable-drive-id-content-update-correction-2026-11-18.md` | A | — | 100644 6ae830bbd1d3528272d425b91304465b3cba6b95 |
| `dev/planning/02-workstreams/WS-07-brain-verification-platform/01-SCOPE.md` | M | 100644 72de2c7233fa206fee0d1e4a8eb51612e990bf1e | 100644 bc515973f666efaabafcb0bce5678b348240b62f |
| `dev/planning/02-workstreams/WS-07-brain-verification-platform/02-ARCHITECTURE.md` | M | 100644 62c99cc456f86fdf19d1ff81e0bb426bcf9d1695 | 100644 a273311868b4b5c1ae98fc51e064249266e3d063 |
| `dev/planning/02-workstreams/WS-07-brain-verification-platform/03-BUILD-DECOMPOSITION.md` | M | 100644 d28cecd183df962d68cd700e9af59855c8f4cf55 | 100644 167ab998de48393ea89f5813f5b244661461b85c |
| `dev/planning/02-workstreams/WS-07-brain-verification-platform/04-VERIFICATION-PLAN.md` | M | 100644 3b38fbfa6fef994295fae7e6e0bb38e881d26051 | 100644 f8cba012c73c452ca8931db52fe6cb1120c23c7f |
| `dev/planning/02-workstreams/WS-07-brain-verification-platform/tasks/bvp-powershell-api-inventory-20261024.json` | M | 100644 1e77fbb122b8cc427dd3220d4e4274a38802f93a | 100644 54942f522bf93c264e7c514940371ee0fcf7219d |
| `dev/planning/02-workstreams/WS-07-brain-verification-platform/tasks/bvp-powershell-ts-exports-part2-20261024.json` | M | 100644 51c64042ab01a6383943d005deda61152ee66d4e | 100644 68e42330437a89db274a998726c99de6583bea89 |
| `dev/planning/02-workstreams/requirement-workstream-coverage.md` | M | 100644 b3fae9fa2cf7520c2b0a35d95c245140ea004599 | 100644 9c4ef14d6bdf8788739486eef715a5ba16d671df |
| `dev/planning/03-verification/verification-plan.md` | M | 100644 df574633ac63bd5571bb77cf95f3b77a9b32d19c | 100644 3fe42bd6eb1634ecfa2368b1f140694cff76f471 |
| `dev/planning/README.md` | M | 100644 d7724bf04e4569b6cd644d71eebec2a5f8b8ec44 | 100644 9a0214177d4d0250074d0cdf9f1d8caa28a2c403 |
| `dev/research/verified-remote-metadata-inventory/dec339-detailed-architecture-2026-10-10.md` | M | 100644 3ba4e17a62108a7b08154ecedb6f9b72f58d2067 | 100644 9fc9a33c2e26a0006f9f1b79199980e08409285f |
| `dev/reviews/dec339-step3-storage-shadow-20261123-review-brain-10-blind-source.md` | A | — | 100644 488c726a80266750f6e84639c8e2154ff5695bd3 |
| `dev/reviews/dec339-step3-storage-shadow-20261123-review-brain-10-final.md` | A | — | 100644 335235e72a5b66741295f8dbcace423429eb0d9c |
| `dev/reviews/dec339-step4-observation-comparison-20261123-review-brain-10-blind-source.md` | A | — | 100644 ac5be6db6b637b0959268b4ecd12a3f5ccf9f9d7 |
| `dev/reviews/dec339-step4-observation-comparison-20261123-review-brain-10-final.md` | A | — | 100644 ef72f3850a83ca09e94fb00d8b034273d1b6eec8 |
| `dev/reviews/dec339-step4-observation-comparison-20261123-review-brain-10-g01-resolution-acceptance.md` | A | — | 100644 1d2931e449e1642f8147af9c8568e017f8860d73 |
| `dev/reviews/dec339-step4-observation-comparison-20261123-review-brain-10-handoff-publication-addendum.md` | A | — | 100644 9880fd570a14ef4d094c5f65e06a6a2a57f75348 |
| `dev/reviews/dec339-step5-f01-20261123-review-brain-11-blind-source.md` | A | — | 100644 7726bcec22940cd2ceb81f17dbe2da0701e8688d |
| `dev/reviews/dec339-step5-f01-20261123-review-brain-11-final.md` | A | — | 100644 24b8019728d77fa830dcccb5e9cf070d26f25ad9 |
| `dev/reviews/dec339-step5-gated-planner-cutover-20261123-review-brain-10-blind-source.md` | A | — | 100644 8fd18842f96feea6931124ee5b5ca152c69f0cdb |
| `dev/reviews/dec339-step5-gated-planner-cutover-20261123-review-brain-10-final.md` | A | — | 100644 979f4e93488d4b743d3020920eec4a0c468a2e92 |
| `dev/reviews/dec339-step6-bu01-blind-source-review-2026-11-24.md` | A | — | 100644 6070288dccb93099d3a252009f22ba1e0b064713 |
| `dev/reviews/dec339-step6-bu01-final-independent-review-2026-11-24.md` | A | — | 100644 72d654568d7f6b755735b26dbed659367334edd2 |
| `dev/reviews/dec339-step6-bu02-blind-source-review-2026-11-25.md` | A | — | 100644 2a3e4564853e06b58c18d95703671a12f075bff7 |
| `dev/reviews/dec339-step6-bu02-final-independent-review-2026-11-25.md` | A | — | 100644 b381f4882bf6d0b530c3c3af37cc5470cb70fa6a |
| `dev/reviews/dec339-ws02-bu01-20261119-review-brain-10-blind-source.md` | A | — | 100644 c99bff4ba9ec01cb1c80ebcf16a405affa617c86 |
| `dev/reviews/dec339-ws02-bu01-20261119-review-brain-10-final.md` | A | — | 100644 2102c173b46a6175b932f10f2367bb4ca05d70a8 |
| `dev/reviews/dec339-ws02-bu02-20261120-review-brain-10-blind-source.md` | A | — | 100644 c4ca1d7e7817fec01d372ba102bccd4a124e5365 |
| `dev/reviews/dec339-ws02-bu02-20261120-review-brain-10-final.md` | A | — | 100644 41578417e06d182524e157f2758eafddafa2a93e |
| `dev/reviews/dec339-ws02-bu03-20261120-review-brain-10-blind-source.md` | A | — | 100644 8bc09333137479e74ed644559b62d9ac218ad44b |
| `dev/reviews/dec339-ws02-bu03-20261120-review-brain-10-final.md` | A | — | 100644 9c7ab734c94fb3c530f5eb193778aea66a47ae9c |
| `dev/reviews/dec339-ws02-bu04-20261120-review-brain-10-blind-source.md` | A | — | 100644 9f880c4dd2defa3c4c4d1721b861f83efda79748 |
| `dev/reviews/dec339-ws02-bu04-20261120-review-brain-10-final.md` | A | — | 100644 8d36fe9752527961c06691af44f6ba2a0c531b3f |
| `dev/reviews/dec339-ws02-bu04-20261120-review-brain-10-r2-blind-source.md` | A | — | 100644 c6ea3d57fcdc3ad30deb50b756626ffb860c865a |
| `dev/reviews/dec339-ws02-bu04-20261120-review-brain-10-r2-final.md` | A | — | 100644 0115d82625174b95e6059b2b2c9e2c16574c3f65 |
| `dev/reviews/dec339-ws02-bu05-r4-20261121-review-brain-10-blind-source.md` | A | — | 100644 41abbd002a0f7402afeacb0dd10fbcb13e5d0483 |
| `dev/reviews/dec339-ws02-bu05-r4-20261121-review-brain-10-final.md` | A | — | 100644 cf2b6f4aef30ca9afbcb4687af8185d1401860f8 |
| `dev/reviews/dec339-ws02-bu05-r7-20261122-review-brain-10-blind-source.md` | A | — | 100644 e683ffa00d39f857f60a43215c3389f5d05ea318 |
| `dev/reviews/dec339-ws02-bu05-r7-20261122-review-brain-10-final.md` | A | — | 100644 2b2e946ecdf2338b9cc041064faece6eb4463e9d |
| `dev/reviews/dec339-ws02-bu05-r9-20261122-review-brain-10-blind-source.md` | A | — | 100644 bd432a3bef1403ec46ea6a2b27f115d74a5fdc18 |
| `dev/reviews/dec339-ws02-bu05-r9-20261122-review-brain-10-final.md` | A | — | 100644 560f3ed95f8f6b4fb94a3726d8635025d44614b2 |
| `dev/reviews/dec339-ws02-bu06-r3-20261122-review-brain-10-blind-source.md` | A | — | 100644 075b29a6cbb94b26664d1773d07fc15d45b94365 |
| `dev/reviews/dec339-ws02-bu06-r3-20261122-review-brain-10-final.md` | A | — | 100644 a255b0d7d9f0b78aa6bec8f674312293f534707e |
| `dev/reviews/dec339-ws02-bu06-r4-20261123-review-brain-10-blind-source.md` | A | — | 100644 720a792ee60f72b10574b904903b0d0012105df0 |
| `dev/reviews/dec339-ws02-bu06-r4-20261123-review-brain-10-final.md` | A | — | 100644 e0251a4a526ad12f5f701e63238c971c5ddeb32e |
| `dev/reviews/dec339-ws03-remote-metadata-transport-20261123-review-brain-10-blind-source.md` | A | — | 100644 9e539a8e3b299651f1369d68bf070173683813ec |
| `dev/reviews/dec339-ws03-remote-metadata-transport-20261123-review-brain-10-final.md` | A | — | 100644 308cb8f0e571e59401a9facc2e08429626f40fc8 |
| `dev/reviews/dec362-20261119-review-brain-10-blind-source.md` | A | — | 100644 ede872ace6b7f008f0ee971be85c8ea3a99c0780 |
| `dev/reviews/dec362-20261119-review-brain-10-final.md` | A | — | 100644 554ff8287621be7f15ec4cc9096a018728ae173c |
| `dev/state/current-state.yaml` | M | 100644 bd5185fd29d245d1dbb525e4b9f47dca3da309a0 | 100644 399f18a97e5186b5faaf8e98827cc1777f672a91 |
| `dev/state/handoffs/dec339-step6-bu01-f03-builder-to-reviewer-2026-11-24.md` | A | — | 100644 26ace4933a1e342d72cf751124fcdda5222e05c7 |
| `dev/state/handoffs/dec339-ws02-bu01-accepted-closeout-2026-11-19.md` | A | — | 100644 3594c764eda242878c08ab3fd4d165978ae3a663 |
| `dev/state/handoffs/dec339-ws02-bu02-accepted-closeout-2026-11-20.md` | A | — | 100644 370b7be4703a8af732cf4e0a64e0e4f03ab72d5c |
| `dev/state/handoffs/dec339-ws02-bu03-accepted-closeout-2026-11-20.md` | A | — | 100644 fa35082548245246bbff7eaf487b476a798bb944 |
| `dev/state/handoffs/dec339-ws02-bu04-accepted-closeout-2026-11-20.md` | A | — | 100644 9c2e826a74731e4271512230712c5fffb2821e38 |
| `dev/state/handoffs/dec339-ws02-bu05-accepted-closeout-2026-11-22.md` | A | — | 100644 394c102e04b1c1ddc69eaef6eed1271429e8df38 |
| `dev/state/handoffs/dec339-ws02-bu05-builder-to-reviewer-r4-2026-11-21.md` | A | — | 100644 953ec45c6d207bfdd32e829284eacec5bb799175 |
| `dev/state/handoffs/dec339-ws02-bu05-builder-to-reviewer-r7-2026-11-22.md` | A | — | 100644 6907cccffc4cf0cbc407ce2636bb2545cffb711c |
| `dev/state/handoffs/dec339-ws02-bu05-builder-to-reviewer-r9-2026-11-22.md` | A | — | 100644 a9063da929f485f333a494e4ce917bc9b1083346 |
| `dev/state/handoffs/dec339-ws02-bu06-accepted-closeout-2026-11-23.md` | A | — | 100644 52054812f410d6627cf438615518bf0e3d029859 |
| `dev/state/handoffs/dec339-ws02-bu06-builder-to-reviewer-r3-2026-11-22.md` | A | — | 100644 1a842ef5be5dab83395a816da8aa32894e760790 |
| `dev/state/handoffs/dec339-ws02-bu06-builder-to-reviewer-r4-2026-11-23.md` | A | — | 100644 c67004c57e6d6bb890bc095e62747b50a77a05b7 |
| `dev/state/handoffs/dec362-accepted-feature-closeout-2026-11-19.md` | A | — | 100644 243135e06f578e6781b28c8c0af0589a9f4ca4aa |
| `dev/state/handoffs/dec362-stable-drive-id-builder-to-reviewer-2026-11-18.md` | A | — | 100644 2c53b9dadfd7ab7a897f15a39ebd0d213e4bcaf4 |
| `dev/test-results/03f86b04-600f-4e89-92ad-3b1767fea073/result.json` | A | — | 100644 a10506c12cf86e3587cbe63881773c6fba154805 |
| `dev/test-results/03f86b04-600f-4e89-92ad-3b1767fea073/result.md` | A | — | 100644 f2863262aa1b917b9d9dd7ce2357db9fccb405d2 |
| `dev/test-results/03f86b04-600f-4e89-92ad-3b1767fea073/terminal.log` | A | — | 100644 31dcc04b8b000d9a1b50194bfa55009516c4f380 |
| `dev/test-results/0e464e25-c193-417e-9398-2d5a050da727/result.json` | A | — | 100644 c2c779afdb22b3f141fb83e1a787d904a41f67bd |
| `dev/test-results/0e464e25-c193-417e-9398-2d5a050da727/result.md` | A | — | 100644 056fa2a58300981bedb20d64f33b707708017b11 |
| `dev/test-results/0e464e25-c193-417e-9398-2d5a050da727/terminal.log` | A | — | 100644 29b3b601256da12d577ed0c1de6ac913ebdbd57b |
| `dev/test-results/1d0342f5-b382-4747-9ccd-f553136a4caa/result.json` | A | — | 100644 c799bf9fbbd809d22e5c8667df311277eb34a66a |
| `dev/test-results/1d0342f5-b382-4747-9ccd-f553136a4caa/result.md` | A | — | 100644 842a1b79c1ff9b3c8ead1c156dabd56842c07641 |
| `dev/test-results/1d0342f5-b382-4747-9ccd-f553136a4caa/terminal.log` | A | — | 100644 65a19ca94e877431f081e4b1c0d83282b054dec8 |
| `dev/test-results/1ea13dfb-d226-49ec-90d0-f521614db147/result.json` | A | — | 100644 1014aef0ef8fe6b6b13fc6b19045e4ccfb1f21a1 |
| `dev/test-results/1ea13dfb-d226-49ec-90d0-f521614db147/result.md` | A | — | 100644 91b2844429964f676f3c2ae540af1fd884d4e483 |
| `dev/test-results/1ea13dfb-d226-49ec-90d0-f521614db147/terminal.log` | A | — | 100644 f01c8fd3b285a4423eeffe582dd050f444c1c4b7 |
| `dev/test-results/22433c07-b82f-4d88-8de5-121be7e98ef7/result.json` | A | — | 100644 459ee244968e34860b00ba4ba904b95debf0c9dc |
| `dev/test-results/22433c07-b82f-4d88-8de5-121be7e98ef7/result.md` | A | — | 100644 4da68744f4f1be915d12ee3d46123f3403697152 |
| `dev/test-results/22433c07-b82f-4d88-8de5-121be7e98ef7/terminal.log` | A | — | 100644 61f463d1f05a72878c95abfb2e3091b173f138e1 |
| `dev/test-results/22c57479-e60d-4b24-a3e1-234afd695a1b/evidence-recovery.md` | A | — | 100644 fe31bcfff3048784b2bc1f3ee1f1ca4a4ea5b5f8 |
| `dev/test-results/22c57479-e60d-4b24-a3e1-234afd695a1b/result.json` | A | — | 100644 7628cb1710f1e194d8a64ae4f704077a442fea70 |
| `dev/test-results/22c57479-e60d-4b24-a3e1-234afd695a1b/result.md` | A | — | 100644 01431ce12298d84215f8f80c8390bc617661a57a |
| `dev/test-results/22c57479-e60d-4b24-a3e1-234afd695a1b/terminal.log` | A | — | 100644 110defab9407075da1abba48df07d4a54811bdd3 |
| `dev/test-results/23148c48-73c2-4640-a076-e5c24cc178a1/result.json` | A | — | 100644 8e452214946f4bc14551eebe5501f10123889149 |
| `dev/test-results/23148c48-73c2-4640-a076-e5c24cc178a1/result.md` | A | — | 100644 25541d307733114f319e7593e143bafcb4dc89f7 |
| `dev/test-results/23148c48-73c2-4640-a076-e5c24cc178a1/terminal.log` | A | — | 100644 a9b7fc47c4a7c1591ddef785f05d99d8beefb04d |
| `dev/test-results/263c1505-d5c7-4a52-bbf8-603842af0519/result.json` | A | — | 100644 ae4fbe90ac70c230957ddbaa60bb3ed3c58f6b3f |
| `dev/test-results/263c1505-d5c7-4a52-bbf8-603842af0519/result.md` | A | — | 100644 363da5c527331ed709255c44dc8262e5a5afd53e |
| `dev/test-results/263c1505-d5c7-4a52-bbf8-603842af0519/terminal.log` | A | — | 100644 1d516b6c058bfdec1b3f4ad79e7a6d3781dbceac |
| `dev/test-results/284f768b-9b6d-40bc-b99a-619c66e39f9f/result.json` | A | — | 100644 5c0137ce9ff516d1732f7490d3c61f767453be18 |
| `dev/test-results/284f768b-9b6d-40bc-b99a-619c66e39f9f/result.md` | A | — | 100644 1c35f598aacf1d0f423e9d55778188946f9dc38c |
| `dev/test-results/284f768b-9b6d-40bc-b99a-619c66e39f9f/terminal.log` | A | — | 100644 ac6bc6958b40ef4b9b8c603039b2cf9c12a942f9 |
| `dev/test-results/3c593452-302c-4cb8-9f18-b9d47f64ffca/result.json` | A | — | 100644 818ec04e200515573d117dc7d616203d9426a090 |
| `dev/test-results/3c593452-302c-4cb8-9f18-b9d47f64ffca/result.md` | A | — | 100644 43e9ce2c89381867730fa8671ae00a364e96a94d |
| `dev/test-results/3c593452-302c-4cb8-9f18-b9d47f64ffca/terminal.log` | A | — | 100644 9212a5571a8cd8d05c6161374f76aeb64605439a |
| `dev/test-results/492c25a7-21d9-41fa-9eed-34d19ae4db93/result.json` | A | — | 100644 e3cd049b984faba714b73871c3c18551a4be5991 |
| `dev/test-results/492c25a7-21d9-41fa-9eed-34d19ae4db93/result.md` | A | — | 100644 b898842dfe393efd4fdde97205c34959e5765e27 |
| `dev/test-results/492c25a7-21d9-41fa-9eed-34d19ae4db93/terminal.log` | A | — | 100644 2aca5ab70d326a80c31e3b9b35245929e9795fef |
| `dev/test-results/4f7089b8-f3fc-4e3d-8534-79f08e474868/result.json` | A | — | 100644 d74b84060bab4ed6067818d811da5ffdbb0caa44 |
| `dev/test-results/4f7089b8-f3fc-4e3d-8534-79f08e474868/result.md` | A | — | 100644 ce16202a5dedc750825f04fecde4be5dbffd9a21 |
| `dev/test-results/4f7089b8-f3fc-4e3d-8534-79f08e474868/terminal.log` | A | — | 100644 d581f14e1487bbae9ab146ff5f93e8f927ee480b |
| `dev/test-results/56e68fb7-2b1f-4b47-9969-9e871bd30f7a/result.json` | A | — | 100644 12d51b2bcce794871c3c59ee924044b03192bc4b |
| `dev/test-results/56e68fb7-2b1f-4b47-9969-9e871bd30f7a/result.md` | A | — | 100644 17226522109f834d166858ae5e3417a4f040bf30 |
| `dev/test-results/56e68fb7-2b1f-4b47-9969-9e871bd30f7a/terminal.log` | A | — | 100644 fcbc576d1214639d215b350f7b156725f16fba19 |
| `dev/test-results/64fc1956-b43e-4551-b000-0b5e3ea0329e/result.json` | A | — | 100644 1fab5dd0cf9cf5a908bb81ad066861fc0645f8d2 |
| `dev/test-results/64fc1956-b43e-4551-b000-0b5e3ea0329e/result.md` | A | — | 100644 66c842c28c9cbcabfeebd0a0bd334087f30175aa |
| `dev/test-results/64fc1956-b43e-4551-b000-0b5e3ea0329e/terminal.log` | A | — | 100644 90e3df37c29d9df8f605109511a0846860a54330 |
| `dev/test-results/6576dddf-6d2a-49b5-ad07-1d1443504120/result.json` | A | — | 100644 305f143cffacd59270d93c7ad07a6faaa1393808 |
| `dev/test-results/6576dddf-6d2a-49b5-ad07-1d1443504120/result.md` | A | — | 100644 4c7542fc14add23288fe4e026397e6a3723946b7 |
| `dev/test-results/6576dddf-6d2a-49b5-ad07-1d1443504120/terminal.log` | A | — | 100644 91644aa9f71b161ce17695088b74d57f36bb79cc |
| `dev/test-results/6b7e7ed4-4f2a-423f-b43e-bf9b797035a5/result.json` | A | — | 100644 829ce77a530cb71c391d9efe94a5e7db7b50e307 |
| `dev/test-results/6b7e7ed4-4f2a-423f-b43e-bf9b797035a5/result.md` | A | — | 100644 14820d8add5e3e1b93ef577521ae077542b485d6 |
| `dev/test-results/6b7e7ed4-4f2a-423f-b43e-bf9b797035a5/terminal.log` | A | — | 100644 53f09ffd1afd977e07aae3551c70aaaf4a78f5b9 |
| `dev/test-results/6cefc4c8-1e53-4cee-b453-d9eeecfe53f1/result.json` | A | — | 100644 b0f06cad29c09ef80632f01105b08a95cf2ec027 |
| `dev/test-results/6cefc4c8-1e53-4cee-b453-d9eeecfe53f1/result.md` | A | — | 100644 c41cb70bc608cd6e47c7ad34a3e7cacd385a51f2 |
| `dev/test-results/6cefc4c8-1e53-4cee-b453-d9eeecfe53f1/terminal.log` | A | — | 100644 99924a5d9608954c63198a4d38cf02adb32f5d77 |
| `dev/test-results/6e7923b7-1527-4590-a6fd-7ce07310ecc1/result.json` | A | — | 100644 5383470c0b110efae261762ace136f6ab8e0782b |
| `dev/test-results/6e7923b7-1527-4590-a6fd-7ce07310ecc1/result.md` | A | — | 100644 07fb479b411734e44d6deeddcfaa6a90e2686d42 |
| `dev/test-results/6e7923b7-1527-4590-a6fd-7ce07310ecc1/terminal.log` | A | — | 100644 329796f05bb37471645095db39231c9513094da0 |
| `dev/test-results/72fc242f-48f5-424e-88c9-a8ca572c0c2c/result.json` | A | — | 100644 c25aaa6a83601bd88e4f4a4da140159fc0a60f3d |
| `dev/test-results/72fc242f-48f5-424e-88c9-a8ca572c0c2c/result.md` | A | — | 100644 00ec03c07bfc8f7ac38f913a23656f5265f077cb |
| `dev/test-results/72fc242f-48f5-424e-88c9-a8ca572c0c2c/terminal.log` | A | — | 100644 f33359ec0c62091b106e558e1330a7da00b508b5 |
| `dev/test-results/747e471f-fc04-4669-b69d-b34075c1c66a/result.json` | A | — | 100644 c38743b0478f9f20e94cb55985699ec43b56245b |
| `dev/test-results/747e471f-fc04-4669-b69d-b34075c1c66a/result.md` | A | — | 100644 ceee4687a076470a30b680b350aee33962402db3 |
| `dev/test-results/747e471f-fc04-4669-b69d-b34075c1c66a/terminal.log` | A | — | 100644 da1d03ea5049f1abb8da569db47150ac9f8ca2f9 |
| `dev/test-results/76cc9c7b-23f4-4c5e-925b-ea08e6b2d1f8/result.json` | A | — | 100644 362e4bcdd4a4c7dee3d7b54e0c46de671fa36ab0 |
| `dev/test-results/76cc9c7b-23f4-4c5e-925b-ea08e6b2d1f8/result.md` | A | — | 100644 11e9561d085dbe6c4201859a32da18839941d2d8 |
| `dev/test-results/76cc9c7b-23f4-4c5e-925b-ea08e6b2d1f8/terminal.log` | A | — | 100644 c73f65b1def1ff4be971781102548beba7a7de6e |
| `dev/test-results/7b9ad4ec-d23e-433e-99ea-475e17399c90/result.json` | A | — | 100644 379c06729359ceed783924a9e13243344c3809fc |
| `dev/test-results/7b9ad4ec-d23e-433e-99ea-475e17399c90/result.md` | A | — | 100644 9fd542ddbdbb3ee547e16e7aeca144f14aaf0a05 |
| `dev/test-results/7b9ad4ec-d23e-433e-99ea-475e17399c90/terminal.log` | A | — | 100644 42760f3264afada4361ba96c5184c7ca82d22df5 |
| `dev/test-results/7e1b476c-73ce-43f2-8bec-da3b96b56c90/result.json` | A | — | 100644 ccc2521fc683affe1bc96dec50d36a40930a9c02 |
| `dev/test-results/7e1b476c-73ce-43f2-8bec-da3b96b56c90/result.md` | A | — | 100644 8d03b4cd6b96418948a3966792dcc1381584bead |
| `dev/test-results/7e1b476c-73ce-43f2-8bec-da3b96b56c90/terminal.log` | A | — | 100644 0eb1653513eaf3d000454b7c63df7948479373cf |
| `dev/test-results/867791e0-7f7a-47f7-a6e8-2a4fec49f1d9/result.json` | A | — | 100644 8638d0917bd48891c68e3bc02ecfca83ef9e0162 |
| `dev/test-results/867791e0-7f7a-47f7-a6e8-2a4fec49f1d9/result.md` | A | — | 100644 06068e5dccba239994fdeef550de550312a9e2af |
| `dev/test-results/867791e0-7f7a-47f7-a6e8-2a4fec49f1d9/terminal.log` | A | — | 100644 2bff9d7b14943e670c8b1642aec4e0aa7f6915b9 |
| `dev/test-results/8796362f-7263-42e4-b255-593dc9259f28/result.json` | A | — | 100644 8ace1177d67e2ddbcdde07a9215b389e6f13cf72 |
| `dev/test-results/8796362f-7263-42e4-b255-593dc9259f28/result.md` | A | — | 100644 46ab3a286b875df7bd6e194fe64292d5d27d54ad |
| `dev/test-results/8796362f-7263-42e4-b255-593dc9259f28/terminal.log` | A | — | 100644 690f1d385fb18de8798653b4fb3c8330f56eb8c2 |
| `dev/test-results/99a90abf-16fd-4e31-a5ca-0d05589de610/result.json` | A | — | 100644 7e6c5f357817406b9c91752d7df0019db8bf7493 |
| `dev/test-results/99a90abf-16fd-4e31-a5ca-0d05589de610/result.md` | A | — | 100644 97623999037ccd1f30c97c7c916b82f8ad16237e |
| `dev/test-results/99a90abf-16fd-4e31-a5ca-0d05589de610/terminal.log` | A | — | 100644 d41efcc3af962009f4c7d749417a96fb5ab33081 |
| `dev/test-results/9d34351e-227f-4082-8ab6-46b7eae3b36e/result.json` | A | — | 100644 4ac86d6ad2f19adb72058dc707846e17126112d1 |
| `dev/test-results/9d34351e-227f-4082-8ab6-46b7eae3b36e/result.md` | A | — | 100644 5837549e6a009032de091fbd6c834627660c2814 |
| `dev/test-results/9d34351e-227f-4082-8ab6-46b7eae3b36e/terminal.log` | A | — | 100644 f941eef1a7c9a6cc5d0369ef30bfdee9dd3c2fb0 |
| `dev/test-results/a1f6f798-e02a-4c3d-8f9e-7c49ee13446f/result.json` | A | — | 100644 8e02e45279a2006b98ffab98dcd45a033cce061f |
| `dev/test-results/a1f6f798-e02a-4c3d-8f9e-7c49ee13446f/result.md` | A | — | 100644 3fe7473f87c6b70ca553d44fdd50ef66498ca22d |
| `dev/test-results/a1f6f798-e02a-4c3d-8f9e-7c49ee13446f/terminal.log` | A | — | 100644 97aabb9241936f64d2f6819ad66151b25929724b |
| `dev/test-results/a344a2a4-2390-4721-bba0-7491260a0b9f/result.json` | A | — | 100644 59719bd833b47f9b9fac2221c2ef6cc0b1369435 |
| `dev/test-results/a344a2a4-2390-4721-bba0-7491260a0b9f/result.md` | A | — | 100644 cf9e2c76369a5240ae939070d7e4f6e1b597ca39 |
| `dev/test-results/a344a2a4-2390-4721-bba0-7491260a0b9f/terminal.log` | A | — | 100644 14ab54bc049ad896d43f7a5f1e4165d21e1fda70 |
| `dev/test-results/a52972e4-ae0d-4a38-9c27-b1d1780d0a90/result.json` | A | — | 100644 3b6510f90146a66a2a48dba21a2507f29d744e81 |
| `dev/test-results/a52972e4-ae0d-4a38-9c27-b1d1780d0a90/result.md` | A | — | 100644 33a6db2cf1f813f9460c5d0e572a9dfac8c2ed7c |
| `dev/test-results/a52972e4-ae0d-4a38-9c27-b1d1780d0a90/terminal.log` | A | — | 100644 e5e1bb92e4fcf5c062c612f530057f289bb6477f |
| `dev/test-results/ad1f838c-bca9-4135-a72a-be9b8383da2f/result.json` | A | — | 100644 05c7cf8eeed8bbbdc97cf4845e90bea5e993a518 |
| `dev/test-results/ad1f838c-bca9-4135-a72a-be9b8383da2f/result.md` | A | — | 100644 cbeb06c9248a7ef0db2eb6748e49325a049bf361 |
| `dev/test-results/ad1f838c-bca9-4135-a72a-be9b8383da2f/terminal.log` | A | — | 100644 1ec27733639b5c12562f3127e2818d23d1a25cd5 |
| `dev/test-results/ba32978e-3536-43bf-8b0a-4ffb4e456c22/result.json` | A | — | 100644 51fb88de740de53163b6de84871a5cc9e9e0d1ac |
| `dev/test-results/ba32978e-3536-43bf-8b0a-4ffb4e456c22/result.md` | A | — | 100644 102baa613787fa909e4bfd715fc9edf84ed553c6 |
| `dev/test-results/ba32978e-3536-43bf-8b0a-4ffb4e456c22/terminal.log` | A | — | 100644 1b2a3babc4f274661a338d68375049a90f340b72 |
| `dev/test-results/ba4606cb-cab1-462e-a572-1b87302414f0/result.json` | A | — | 100644 d9efe78a549eb8029dbc52760acc45d8085de050 |
| `dev/test-results/ba4606cb-cab1-462e-a572-1b87302414f0/result.md` | A | — | 100644 9e2825c6e6976ee12c94481ccbce81aa81673524 |
| `dev/test-results/ba4606cb-cab1-462e-a572-1b87302414f0/terminal.log` | A | — | 100644 364444dd7a70a232775e8190bab6a354d840e385 |
| `dev/test-results/bec72225-365c-47ae-bb87-f3336cb96fef/result.json` | A | — | 100644 1d0e3f24fdfd87ae50d828681e9580ac60754d77 |
| `dev/test-results/bec72225-365c-47ae-bb87-f3336cb96fef/result.md` | A | — | 100644 b1a6479b02da4b76de47fb4472d1012d0a809608 |
| `dev/test-results/bec72225-365c-47ae-bb87-f3336cb96fef/terminal.log` | A | — | 100644 cbae16a78b726bc67af90df781a50424fbd20d9a |
| `dev/test-results/c811bde1-7bef-42e8-8d09-3d3d014d0137/result.json` | A | — | 100644 6ae7c3703362ed9c7b9d0d1095d5e17d6974d857 |
| `dev/test-results/c811bde1-7bef-42e8-8d09-3d3d014d0137/result.md` | A | — | 100644 fb96bfbbfb6d8e8ad62fe39e3a7b7716393ae8f4 |
| `dev/test-results/c811bde1-7bef-42e8-8d09-3d3d014d0137/terminal.log` | A | — | 100644 e261b2780a6a7bd6fd15f2723a0328a764e93eb6 |
| `dev/test-results/c89fde2e-d72b-44af-a75c-11b773d1688c/result.json` | A | — | 100644 a5174f27d4bc15c505a2df84d23ffc2ba7da500a |
| `dev/test-results/c89fde2e-d72b-44af-a75c-11b773d1688c/result.md` | A | — | 100644 180bcb6299e0704c7cdac47394611221ab471dc9 |
| `dev/test-results/c89fde2e-d72b-44af-a75c-11b773d1688c/terminal.log` | A | — | 100644 fe46b1bce9e44238f8f99ca6dba907501f1ac585 |
| `dev/test-results/c90bbb37-a79b-46a7-9612-5977207e3789/result.json` | A | — | 100644 c2c0c11fc0cba20eda6f3ba7559913b2561a14a5 |
| `dev/test-results/c90bbb37-a79b-46a7-9612-5977207e3789/result.md` | A | — | 100644 59259a49577fcd3cf309c3265df1f7f9e39e946e |
| `dev/test-results/c90bbb37-a79b-46a7-9612-5977207e3789/terminal.log` | A | — | 100644 9c8b47ec7240b88e2c8c8176267e3114454de0fa |
| `dev/test-results/ca1fab98-0c7e-4740-b156-2f613d744f9d/result.json` | A | — | 100644 735a6a02494026e9efee9dfbef21cef1a9d361bb |
| `dev/test-results/ca1fab98-0c7e-4740-b156-2f613d744f9d/result.md` | A | — | 100644 cb5aea1411e4098a23db2cf3fef63181b20850ab |
| `dev/test-results/ca1fab98-0c7e-4740-b156-2f613d744f9d/terminal.log` | A | — | 100644 3987cd77d077cf86d66aabc2978d7065a35e6783 |
| `dev/test-results/d0260a16-e6f9-470d-a39c-bc0225e1e1a3/result.json` | A | — | 100644 f6015a1ac322ce71efd5e7a23ed119422c94ee82 |
| `dev/test-results/d0260a16-e6f9-470d-a39c-bc0225e1e1a3/result.md` | A | — | 100644 1c22ea3be09674d15591a805b1bb6019d9e67449 |
| `dev/test-results/d0260a16-e6f9-470d-a39c-bc0225e1e1a3/terminal.log` | A | — | 100644 28e8fc4a7bd7bf80a7224fe199f97f90b01cb3e2 |
| `dev/test-results/d8e9b739-6353-44cd-a4b0-5695c4c09228/result.json` | A | — | 100644 0d9e73e2ee696af0b757baefdee3430c15b27c40 |
| `dev/test-results/d8e9b739-6353-44cd-a4b0-5695c4c09228/result.md` | A | — | 100644 a44e0c678de5aca302c8ffda75ea9dc8e89e2c62 |
| `dev/test-results/d8e9b739-6353-44cd-a4b0-5695c4c09228/terminal.log` | A | — | 100644 68a406ebb5b370e4f99e8ac642ac12f651585dc9 |
| `dev/test-results/e2b30f3d-2faa-45e6-be88-ae604e8cebcf/result.json` | A | — | 100644 93d3b1f432d318d8efa438cd46596ae4c97bc407 |
| `dev/test-results/e2b30f3d-2faa-45e6-be88-ae604e8cebcf/result.md` | A | — | 100644 b267045bdaa190c2d1d680b385a034b43c5341c8 |
| `dev/test-results/e2b30f3d-2faa-45e6-be88-ae604e8cebcf/terminal.log` | A | — | 100644 bf52f7ba48b4e34fa201a4ac4991b6c8b8905fec |
| `dev/test-results/f48d6511-ec06-405c-8738-f8b91662b0d1/result.json` | A | — | 100644 bc5443b7693c435504e795c4a827f6da4af0f6ba |
| `dev/test-results/f48d6511-ec06-405c-8738-f8b91662b0d1/result.md` | A | — | 100644 2efbf217985fa92b859f9bd09925f89e47350ad3 |
| `dev/test-results/f48d6511-ec06-405c-8738-f8b91662b0d1/terminal.log` | A | — | 100644 7818c6e413848c283f461295a3c48fe1af96fd5d |
| `dev/test-results/f5464803-6b77-4ffd-bf9c-29cde7b4f91d/result.json` | A | — | 100644 5d7cee304b621bb33ea8fed75bc1958201e53dcc |
| `dev/test-results/f5464803-6b77-4ffd-bf9c-29cde7b4f91d/result.md` | A | — | 100644 062d75754de09a4bce7be7f270754d79f07e58c3 |
| `dev/test-results/f5464803-6b77-4ffd-bf9c-29cde7b4f91d/terminal.log` | A | — | 100644 973537c7548a80df5946dc1ba1c02afa2312708e |
| `dev/test-results/f7af01fb-f687-44b0-9e61-e1a0b5bab6d9/result.json` | A | — | 100644 734ac0843632b112bb179d31a7e11c86a0d1fdfe |
| `dev/test-results/f7af01fb-f687-44b0-9e61-e1a0b5bab6d9/result.md` | A | — | 100644 bc7b67a0c274dd9c9b98e9692a6930d625892867 |
| `dev/test-results/f7af01fb-f687-44b0-9e61-e1a0b5bab6d9/terminal.log` | A | — | 100644 873cf2b6016026d1cf1569931a12b178c34bb74e |
| `dev/test-results/fa4c0e0f-7ae1-4581-8f57-0a936e0dd0ea/result.json` | A | — | 100644 2e5f20d254a66d4324244dcd894a911dc2d3ea28 |
| `dev/test-results/fa4c0e0f-7ae1-4581-8f57-0a936e0dd0ea/result.md` | A | — | 100644 145cf41703db6f7613159f8631ea67f870942ead |
| `dev/test-results/fa4c0e0f-7ae1-4581-8f57-0a936e0dd0ea/terminal.log` | A | — | 100644 fc562a6cc315167260ff41568e91b353400911e2 |
| `dev/test-results/fe5780d5-9df0-4371-aa7d-c550cc03a161/result.json` | A | — | 100644 0bd29331599e73a80eba032a7d08b4fd565330a7 |
| `dev/test-results/fe5780d5-9df0-4371-aa7d-c550cc03a161/result.md` | A | — | 100644 b2f4fcaafc8a09cd28725f8013cf0068505b8227 |
| `dev/test-results/fe5780d5-9df0-4371-aa7d-c550cc03a161/terminal.log` | A | — | 100644 ea17848b10662e366c59bbf9f15bc440000457fd |
| `package.json` | M | 100644 eb9b316d0a385e111ebe2fc605e06f09adcd029a | 100644 31d1bdf40adf17009c7822f87dffbc1827fa2af1 |
| `src/contracts/synchronization-foundation.ts` | M | 100644 fde30f9ed2b13b878476759c3c0f4d7ddbbc5af6 | 100644 4731e57867868a3b3fdd2b0f13d0880bafab37f4 |
| `src/contracts/verified-metadata-inventory.ts` | M | 100644 e45b69406fc2c4cefd47af3f3ec8f118121691f5 | 100644 3465bfd862a0621fe41d467b38f7edc82c118016 |
| `src/drive/auth.ts` | M | 100644 d6851a6ad13815c74b6f33b150d108f50d120c7a | 100644 8c39a40fbb77e7c4e09151169cc97d465de25110 |
| `src/drive/google-drive-port.ts` | M | 100644 23bea39d2c3c9dab0203afcbe96083cc71b673f2 | 100644 cea8afcc3dfec237eb365ee5836d7446b03842c0 |
| `src/drive/inventory-metadata-source.ts` | M | 100644 f367386e34d2c8ab06b07a658c25416fbdc4fb57 | 100644 d1fe82893359c552846e3a11d9fda1b18f7878e1 |
| `src/drive/runtime.ts` | M | 100644 ed4709c7ef0450e378353f669406193d9f7e09d1 | 100644 e803fb6f78fa1367f95e1dfd2fc8fa5d6f06fa30 |
| `src/drive/verified-metadata-inventory-reader.ts` | M | 100644 fb16ef1202cd277689648d6b61e6b458691eb326 | 100644 ef2dbc048409d6ed91fc75afc808faf46efdb4cb |
| `src/product/authoritative-production-executor-base.ts` | M | 100644 cc3484411ace1c1546a411d4a0e22e71f778738f | 100644 462aa5746516bfae421cc14a1d344da42d9ebf11 |
| `src/product/durable-intent-recovery-base.ts` | M | 100644 1d2437f347e958f88996e8352afc2644bb6b387f | 100644 c5d3745a67ac94f621157d0884de507ee489e471 |
| `src/product/durable-intent-recovery.ts` | M | 100644 728e5cd4f4716bc864d1db4a8f9a5a477e20c0d7 | 100644 6f02e337f6064277b962f041e33852153b28de4f |
| `src/product/inventory-backed-snapshot-assembler.ts` | M | 100644 e9e6cb41658a7d6a5e33addb642d77ad7a381049 | 100644 93443ebb95849abbfcc80499f7806d80f08d87d1 |
| `src/product/inventory-planning-cutover.ts` | A | — | 100644 445452302753e62e731a5926168b3dbc9ebe59f5 |
| `src/product/local-vault-boundary-seam.ts` | M | 100644 ab98db19584133bcf361dde4e834e54336749bc2 | 100644 fba88250699ea05f746a5aa97fad77299105c6a0 |
| `src/product/path-scope.ts` | M | 100644 9e6413208d55d27ce605d142f284506521eeed6a | 100644 e93bb3e90da56c4651a185644b3ad9f3981e2ce6 |
| `src/product/plugin-data.ts` | M | 100644 64ed5e55fe5a809930a88a46d080ae653c293d9a | 100644 40acab1c6a1c335e339dfac400c9121980561b49 |
| `src/product/product-controller-base.ts` | M | 100644 3ee3f4d5fdf0edd11bb21786292cce7ab39d3fd8 | 100644 b13fac8571b92e00e394098b470afe26309e3723 |
| `src/product/product-controller.ts` | M | 100644 37e574d5d6d5c7c4ceb44813c110026912bcab27 | 100644 0ea40e10809ee8749a7fb70cc93972844a2939c8 |
| `src/product/remote-update-convergence.ts` | M | 100644 72e9b5177041460016d5765d1cf4d3e14acc82f9 | 100644 3381b87a5544b077259da0220ec669d4dfc21ab1 |
| `src/product/runtime.ts` | M | 100644 7ac447f0026bb82af959e35de033b6b3e661f3c5 | 100644 224b3c0eb624e19a7fe5b4e82dca8f890285c4ca |
| `src/product/snapshot-assembler.ts` | M | 100644 13fac1d5ce3110f841207d3b8371b795fe5782b3 | 100644 2e614493b3bd4c07c0be5925f209dee09317f93a |
| `src/product/synchronization-adapters.ts` | M | 100644 65d0e8814e3cfe6602bb7677bbc793f4532604b9 | 100644 c15b0fda6d274b88aa8a63b971f62ca416d2a13f |
| `src/product/verified-inventory-planning-projection.ts` | M | 100644 9c4c07fa69cc0f1d503908b18ad41f669a74af32 | 100644 d94bc7b80eaac2086af95c68976ad2ec02fe8200 |
| `src/state/indexeddb-inventory-authority-storage.ts` | M | 100644 adebfd5b67b398684be90109aa6af402d264c037 | 100644 9444aa5585b38703685509d29e527b632bd6ac5a |
| `src/state/indexeddb-inventory-storage.ts` | M | 100644 0564cb291f7a5f42e664eda1b4fc984e5daf590b | 100644 45712f6de6c4a3b3b18a85d65576ff1b162f1db6 |
| `src/state/indexeddb-state-storage.ts` | M | 100644 52b539e38c24809397b21aeb9e9c9afd0ac0904d | 100644 e4a7f4b7f5d90f2107c685670a0bfa70b43578e2 |
| `src/state/persistent-state-store.ts` | M | 100644 60eb78f360b941144e0375e37f431dd0a053a78c | 100644 8b6d1395d27d4f62e2d9d7b89d2d6bf88e49f7e8 |
| `src/state/verified-inventory-integration.ts` | M | 100644 c03d3f74506ceb58fd179fbf4b851aeb701f35f7 | 100644 54510d1f93aa528a19de6e0bdf4185a32e8458e1 |
| `src/state/verified-local-inventory.ts` | M | 100644 a6803394cc87c3d2fc3386b2237c8487f68b1bff | 100644 e547d6610190e94c90fef3cd070ff51adb546503 |
| `src/state/verified-metadata-inventory-validation.ts` | M | 100644 c4f63971c7b47928029c4185e40063dca7e22ad1 | 100644 3b2fe1c39a0da6e7382391721818617909890db2 |
| `test-platform/src/scenario/scenario-runner.ts` | M | 100644 cfe4db3b24b050eaa27ca784d8abb0ad4f9f935d | 100644 309f896016e4cc826962bbd4bc948f00ed8606d7 |
| `test-platform/src/virtual-world/in-memory-google-drive.ts` | M | 100644 11e60175fa5fb8c34ceda33446eb9502923b6726 | 100644 a094a95030af719353b9a900e23a655a4ee56839 |
| `test-platform/src/virtual-world/per-device-runtime.ts` | M | 100644 219442e19986384ac598f4765ebf5b77838409ee | 100644 97404032fbbdd11d29ab0d16f8761d2012f75169 |
| `test-platform/src/virtual-world/virtual-world.ts` | M | 100644 b2fa0382ee84942e349d0faf3ae73543da91087e | 100644 ec5e496934ccbd6d050c75c0654d2b6a7f074a53 |
| `test-platform/test/batteries/deterministic-battery-registry.ts` | M | 100644 a941f7a9cbb4d61cb151e6528a6971abcfc88dc6 | 100644 56e5feee68dd9a0ebab73a22ff39ea402811d6a7 |
| `test-platform/test/dec339-continuity-safety.test.ts` | A | — | 100644 991d13e1c04cfbd1f111552132e5892e66ccb2fd |
| `test-platform/test/dec339-lifecycle-provider-fixture.ts` | A | — | 100644 49ed4c4311a740459ac688599236503260588b85 |
| `test-platform/test/dec339-simulated-lifecycle.test.ts` | A | — | 100644 ba915ecf51783ce964c388e2e4518d9570e65276 |
| `test-platform/test/deterministic-battery-registry.test.ts` | M | 100644 6f163179b7372e629daae9e36ae4011cf63b67a1 | 100644 eac533661bca5ec2d7cfe2d44c9d7a932c392798 |
| `test-platform/test/s07f-deterministic-scale-resource-measurement.test.ts` | M | 100644 f1b52c608acd566877301610b9a041346dd9fc66 | 100644 1922ab7b1886fc07cde2aa7842afe4455e0d71d7 |
| `test-platform/test/virtual-world.test.ts` | M | 100644 44943e679f1ea0720e405ba06cd8a4ed7b7e96ee | 100644 1f676590c5451f22ff9b2923fe2ef16928c6d54b |
| `tests/adversarial/phase6-foundation-failure-provenance.test.ts` | M | 100644 710129a89f67e13b633effb3b7c95ac2914a4e7d | 100644 d7235484f4d754f584c7ce658f5d7921da6385d2 |
| `tests/adversarial/s09-g1-runtime-authority-interleavings.test.ts` | M | 100644 94cf16c41ac7bb5483a0ef3fcc93ce9e58d60803 | 100644 39dfd10407c42f7975e8209026877d3c8875d60c |
| `tests/browser/dec339-real-idb-context-harness.ts` | A | — | 100644 70c6bb86b03e238a141dd58cf3be9508e5c91277 |
| `tests/contracts/drive/phase6-remote-protocol.test.ts` | M | 100644 b9d7d2b97434d4b6d6c10b70aa8e708291351ad0 | 100644 f2d03ad6bd7ce9c0bdb7a529c82bf7e6bfd45c2f |
| `tests/fixtures/dec339-inventory-idb-fixtures.ts` | M | 100644 86a3dc75456b87ab234210dad1977f760cdd569c | 100644 e595e3b0d79d5ecfcd64e2d69e86a25b8efebee9 |
| `tests/fixtures/deterministic-indexeddb.ts` | A | — | 100644 cec0e2dd148b6898c1b3f3d896978b8ba7d98aa5 |
| `tests/integration/dec339-final-provider-composition.test.ts` | A | — | 100644 1471b1ccfa693506859685093b576f050acfaba8 |
| `tests/integration/dec339-indexeddb-real-browser-upgrade.test.ts` | A | — | 100644 6336f4bfb842a62f909417f456f281e53abd9e66 |
| `tests/integration/dec339-indexeddb-transaction-integration.test.ts` | M | 100644 0df8da6126521fae65833f3adc9eb5b54cd5d16b | 100644 f0faa8677bfdbbfafd633596b0a0bc5ad6588d69 |
| `tests/integration/dec339-local-observation-integration.test.ts` | M | 100644 ca919c0ae82774d9a9802a83b3c0b74596bd120b | 100644 934bc3fcbe58a9daf56e93a7f3c0e3738dd144c5 |
| `tests/integration/dec339-step3-shadow-continuity.test.ts` | A | — | 100644 227972b27624e7f679cfe25cc44d23a9369e0baf |
| `tests/integration/dec339-step4-observation-comparison.test.ts` | A | — | 100644 2b2c7572da552717f855187cf4664399373553a1 |
| `tests/integration/dec339-step5-gated-planner-cutover.test.ts` | A | — | 100644 4b2100b3254056f82b5a69036d3261318f618854 |
| `tests/integration/dec339-targeted-convergence.test.ts` | M | 100644 b5f70a1fa611e59cce1871e70a1da0ddbefcba46 | 100644 1399d1a76764670400a1521afe1af7d88bb260bd |
| `tests/integration/integration/h-u3-feed-lifecycle-merge-integration.test.ts` | M | 100644 f5f23b21b1780093fc3cd675f130fc009c366feb | 100644 4e1a9de1844230defc166d04e7b3e35424ffdb75 |
| `tests/integration/orchestration/lat04-authoritative-precondition-dedup.test.ts` | M | 100644 d227ee74ba0c696e4a11bd4cd791476466e0f273 | 100644 92c335e1202bc5ca06aabd84cc7236c5c82cda04 |
| `tests/integration/orchestration/v1.2-d-c13-predecessor-preserving-update.test.ts` | M | 100644 3aad6ca346e3821a3fe8913c8bb18d040bd2a9da | 100644 f15223e9b2a040564120370a3aa9fe34de9e193f |
| `tests/integration/orchestration/v1.2-durable-intent-recovery.test.ts` | M | 100644 abdd3dcc5f21b3c62d8257620a7c2e78da4b7918 | 100644 a8945e2a3c6bdc062305a4ae8d4d7935d83fe213 |
| `tests/integration/orchestration/v1.2-production-authority-path.test.ts` | M | 100644 0849dc11a2d102ebe2d59f1a451fddff7f735233 | 100644 a979e4c1e501d61d9fa51c66cfaec964a033aada |
| `tests/integration/orchestration/v1.2-production-identity-authority.test.ts` | M | 100644 39ebe4c178d5c11602c557f4166cba7f00fef0b6 | 100644 390b9de15be4301195c2b3a4fe2fa66fbe985044 |
| `tests/integration/orchestration/v1.2-production-lifecycle-composition.test.ts` | M | 100644 6e55ae586eb1e96a5dd1d1990bd37f3150262f2b | 100644 c917a5a5b4de9327de5136dd3f11542ac60f9b0d |
| `tests/integration/phase5-controller.test.ts` | M | 100644 f066810e0412a5e8bbb47ac085a37299cfc14e75 | 100644 e50f55066d2a565c55c6cd43451a930361c2ea4b |
| `tests/integration/phase5-group-d-active-run-integration.test.ts` | M | 100644 1e24ab55fba9928960dfd111c4a276dc525dfe5e | 100644 df83a384b55c3796c46f4d579cbe997609976c59 |
| `tests/integration/phase5-group-d-conflict-destruction-integration.test.ts` | M | 100644 ee9adf76910b40429ea35b605631adb319981c35 | 100644 4d579bf8e492924f789dc05e418b30219fe53493 |
| `tests/integration/phase5-group-d-first-sync-integration.test.ts` | M | 100644 dfb4bfa1caed4d401d5be30dfd1e24cc5b3232f0 | 100644 f4c02758632a6d367d9b7eccedcd3a371f79357e |
| `tests/integration/phase6-log07-end-to-end-observability-verification.test.ts` | M | 100644 a9635fe26fef73d5d901b1386a53cba63694e3a0 | 100644 deaff0ff1e7b3be89847a29442cc75dd67570108 |
| `tests/unit/dec339-benchmark-observability.test.ts` | M | 100644 e693239f8fafaff4f7e9b7f7cf3a3bd6f29e8261 | 100644 9eb23f60fef4c7bb2a1920dc80f049ced1187c41 |
| `tests/unit/dec339-continuity-authorization.test.ts` | A | — | 100644 24a3ab443123ea0c48038836466812d4cda2875f |
| `tests/unit/dec339-deterministic-safety-equivalence.test.ts` | M | 100644 3bfa76c3cddf2b8117bd2e1ef996ff174956bd55 | 100644 f03ad5a1db7359fdd00e7b8f1597d919acdbd5c7 |
| `tests/unit/dec339-indexeddb-transaction-core.test.ts` | M | 100644 fab9a7f23ab7249adb4dce1dea5f647aaa2df165 | 100644 0111268ec0383f6e5d7f8de78b1fdb41a20f1ef8 |
| `tests/unit/dec339-remote-reader.test.ts` | M | 100644 dc39d9f3e3cb422e9e0bf41468406c25f7e90152 | 100644 b00395f9b23282fbf9bee910cede052b1c9b149c |
| `tests/unit/dec339-snapshot-assembly.test.ts` | M | 100644 b1df3fbce248386536ca8d9fce60144013a7bd35 | 100644 fb1bd314ab001ba29278572dba18374395fe93a9 |
| `tests/unit/dec339-targeted-effect-safety-comparison.test.ts` | M | 100644 df984928bce81c20e40d3d13fae1636c37655b93 | 100644 649d8e463927f48af9e62f8732460acec12e12b4 |
| `tests/unit/dec362-stable-drive-id.test.ts` | A | — | 100644 1f9a260a47ef18b99d5b339c4ec6e1a32902e407 |
| `tests/unit/phase3-drive.test.ts` | M | 100644 cdfde4f7caeac07714569c46c200bce82d35fe97 | 100644 615fd5c29c150b01bdfa4f6f9cccf8ea0a2e8b70 |
| `tests/unit/phase6-a03-first-sync-conflict-resolution-authority.test.ts` | M | 100644 77977cc7c3e3eef827c9026a8dc92f28d07aad31 | 100644 227ea8660c3a82b246092fce22a710d9523137c9 |
| `tests/unit/phase6-log03-google-drive-semantic-operation-tracing.test.ts` | M | 100644 8caf43428a03c2c2f4a24073dfd11016d307f79a | 100644 4c52e463f4f758892b3bc6c05c2d1cb2734c11d2 |
| `tests/unit/phase6-sync-architecture-foundation.test.ts` | M | 100644 00451df90e29b8c48f499f3b129d2cc8209c64ca | 100644 b0b803746b503e1e566dcccfe303dda9a898dafb |
## Accepted source to Reviewer handoff HEAD
432ad629fb3d6c9a689ff325e3411b61bf4cf0d2 / adc3f9d7c962630b74d57972853e18183439fb7e. Seven evidence/review/state changes; no production, dependency, script or test changes.
| Path | Change | Before mode/blob | After mode/blob |
|---|---|---|---|
| `dev/_ca-output.md` | M | 100644 85929514226d95b2bfa524735655b4da1887e2a3 | 100644 497219b4713635203fc192301bc4c75405a649ce |
| `dev/reviews/dec339-dec362-final-integration-blind-source-review-2026-11-28.md` | A | — | 100644 916d1d9dbe1ec5332f7b9d474abfb9901d78d1bf |
| `dev/reviews/dec339-dec362-final-integration-final-independent-review-2026-11-28.md` | A | — | 100644 9bdf805728994212861f380b676f2b5877f73802 |
| `dev/state/current-state.yaml` | M | 100644 399f18a97e5186b5faaf8e98827cc1777f672a91 | 100644 8ffeff2663a1a3c143819ffaaca2da5d6ce2b05c |
| `dev/test-results/7962480e-c22a-4bc3-977f-778651cfbb86/result.json` | A | — | 100644 a6a86c4a745faecdc633a21a0e04aec70fe3f70f |
| `dev/test-results/7962480e-c22a-4bc3-977f-778651cfbb86/result.md` | A | — | 100644 9ac8bab7e31065798e71e4510f13038c2b96be84 |
| `dev/test-results/7962480e-c22a-4bc3-977f-778651cfbb86/terminal.log` | A | — | 100644 379b6c0581ff38bac5816b322a9b4d5655421fa4 |
Builder closeout adds only this manifest, Owner decision packet and current-state metadata. These are documentation-only and do not redefine the tested source. Any later merge request must refresh both refs and capture its actual final proposed tree (including these records and any operational evidence).
