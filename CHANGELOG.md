# Changelog

## [0.4.0](https://github.com/Serraniel/nepfleet-ui/compare/v0.3.4...v0.4.0) (2026-12-27)


### Features

* a container's last log lines on the stack page ([#172](https://github.com/Serraniel/nepfleet-ui/issues/172)) ([f707df9](https://github.com/Serraniel/nepfleet-ui/commit/f707df986b0d6718d64643236ebbd564cb35dc47))
* a progress bar while a stack applies ([#152](https://github.com/Serraniel/nepfleet-ui/issues/152)) ([d6648cf](https://github.com/Serraniel/nepfleet-ui/commit/d6648cf75bb3a435ee3f3f686dbd416d078dbccf))
* a Secrets link on the stack page ([#200](https://github.com/Serraniel/nepfleet-ui/issues/200)) ([4f9b9f7](https://github.com/Serraniel/nepfleet-ui/commit/4f9b9f799c37db511a10bc8c0e35a5eab05fd6b9))
* a stack's containers on its page, with restart, stop and start ([#171](https://github.com/Serraniel/nepfleet-ui/issues/171)) ([61ea734](https://github.com/Serraniel/nepfleet-ui/commit/61ea7347eab69adab233e497a68f10a968845048))
* a stack's settings as a form, and what it waits for first ([#202](https://github.com/Serraniel/nepfleet-ui/issues/202)) ([3e250e6](https://github.com/Serraniel/nepfleet-ui/commit/3e250e64f9a5d2ac67678fd35500d2940f8c95c7))
* a standing overview of every machine's host updates ([#187](https://github.com/Serraniel/nepfleet-ui/issues/187)) ([b640289](https://github.com/Serraniel/nepfleet-ui/commit/b640289e62cac021137b65de2b3a26d999210656))
* a YAML editor for stack files, checked as you type ([#264](https://github.com/Serraniel/nepfleet-ui/issues/264)) ([91e7d64](https://github.com/Serraniel/nepfleet-ui/commit/91e7d6425fbee096b5915d8659e0cd3a4140966e))
* **access:** pick each person's role and stacks ([#260](https://github.com/Serraniel/nepfleet-ui/issues/260)) ([1e52df1](https://github.com/Serraniel/nepfleet-ui/commit/1e52df1899091e2b01093e7cb79893bdb44ce3d0))
* **access:** tokens of scope metrics, for Prometheus ([#259](https://github.com/Serraniel/nepfleet-ui/issues/259)) ([fdf76ad](https://github.com/Serraniel/nepfleet-ui/commit/fdf76ad8bad70d03a873a9d389c528d663dd3f47))
* add and remove notification channels in the app ([#154](https://github.com/Serraniel/nepfleet-ui/issues/154)) ([2e3208e](https://github.com/Serraniel/nepfleet-ui/commit/2e3208e2694e6501d3a0000fe36005a95002d090))
* check a machine's pending host updates from Fleets ([#167](https://github.com/Serraniel/nepfleet-ui/issues/167)) ([4fe4606](https://github.com/Serraniel/nepfleet-ui/commit/4fe4606dab124d4b9c55cae4a7476d83993323b1))
* check host updates on all machines at once ([#184](https://github.com/Serraniel/nepfleet-ui/issues/184)) ([2660819](https://github.com/Serraniel/nepfleet-ui/commit/2660819617e97a7c8b9991fd6ab564493d4249b2))
* check NepFleet on a machine from Fleets ([#153](https://github.com/Serraniel/nepfleet-ui/issues/153)) ([a73ec29](https://github.com/Serraniel/nepfleet-ui/commit/a73ec29112298128df096a7d03c7ff98c33e84dd))
* edit which notifications go to which channel ([#186](https://github.com/Serraniel/nepfleet-ui/issues/186)) ([6ce53e7](https://github.com/Serraniel/nepfleet-ui/commit/6ce53e701a3d80b2d6d2c081c03b66f71877a82e))
* **fleets:** one field adds a machine over SSH or a NepFleet server over HTTPS ([#258](https://github.com/Serraniel/nepfleet-ui/issues/258)) ([06ce173](https://github.com/Serraniel/nepfleet-ui/commit/06ce17342bce93daf481a3ebfdd96dabc32ac6d7))
* **fleets:** point to the key backup from the remote doctor ([#256](https://github.com/Serraniel/nepfleet-ui/issues/256)) ([41cc273](https://github.com/Serraniel/nepfleet-ui/commit/41cc273b5ca98b98ae7307f116378d81442bacf9))
* follow a container's logs live on the stack page ([#183](https://github.com/Serraniel/nepfleet-ui/issues/183)) ([4179e81](https://github.com/Serraniel/nepfleet-ui/commit/4179e81087a30291efebcfe185b3eb9c7e4e59a8))
* **health:** back up the age key from the Key copy warning ([#213](https://github.com/Serraniel/nepfleet-ui/issues/213)) ([272d249](https://github.com/Serraniel/nepfleet-ui/commit/272d249f7bc5b6547beafeb4691b47e2f62e59d5))
* **health:** give the ingress network IPv6 from the doctor's IPv6 warning ([#254](https://github.com/Serraniel/nepfleet-ui/issues/254)) ([4e260e0](https://github.com/Serraniel/nepfleet-ui/commit/4e260e063a327525bc9f0aa38ec9f3c4523953e7))
* let Caddy create the DNS records from Health and Check NepFleet ([#182](https://github.com/Serraniel/nepfleet-ui/issues/182)) ([af0c4f2](https://github.com/Serraniel/nepfleet-ui/commit/af0c4f2c8cb6fa29f78163a32944935fdd4f43d6))
* **notifications:** a guided setup from Features: ntfy first, route presets, test ([#214](https://github.com/Serraniel/nepfleet-ui/issues/214)) ([df31f2e](https://github.com/Serraniel/nepfleet-ui/commit/df31f2e80690b7da34c77999f1dec80bff7f20f6))
* **notifications:** fleet mail settings with a test mail ([#215](https://github.com/Serraniel/nepfleet-ui/issues/215)) ([62459fd](https://github.com/Serraniel/nepfleet-ui/commit/62459fddfb292c8f0706ddcf6a53cea35ca452f7))
* **notifications:** live events and an unread badge for backends reached directly ([#261](https://github.com/Serraniel/nepfleet-ui/issues/261)) ([be487bd](https://github.com/Serraniel/nepfleet-ui/commit/be487bdc48f4ef1417768db885c5a01eb59ce4b5))
* **notifications:** pair an unreachable host with its return ([#232](https://github.com/Serraniel/nepfleet-ui/issues/232)) ([0195343](https://github.com/Serraniel/nepfleet-ui/commit/0195343975b76d99eb9e81b98335d9d495304483))
* **notifications:** pair container problems with their recovery ([#231](https://github.com/Serraniel/nepfleet-ui/issues/231)) ([77cfbdc](https://github.com/Serraniel/nepfleet-ui/commit/77cfbdc556b20acfdd6073fc6d90dd3d23f8eaa5))
* **notifications:** show each channel's last delivery ([#216](https://github.com/Serraniel/nepfleet-ui/issues/216)) ([ed60a35](https://github.com/Serraniel/nepfleet-ui/commit/ed60a354a7ececd784858d7bf8bf082aed9549dc))
* offer edge updates from a daemon built from main ([#175](https://github.com/Serraniel/nepfleet-ui/issues/175)) ([b7847f7](https://github.com/Serraniel/nepfleet-ui/commit/b7847f7351744640d157fc0b9903d1f22a8c804a))
* offer to update a machine's NepFleet to the app's version ([#157](https://github.com/Serraniel/nepfleet-ui/issues/157)) ([bf6feb9](https://github.com/Serraniel/nepfleet-ui/commit/bf6feb9a9b3785223ff9e3828a34cf1dfe9b1f11))
* offer updating a host whose package lists may be out of date ([#192](https://github.com/Serraniel/nepfleet-ui/issues/192)) ([07c9acf](https://github.com/Serraniel/nepfleet-ui/commit/07c9acfdf5eb8a3dc1ab89e5111cf5fdcd139cc0))
* progress bar while a machine is set up ([#163](https://github.com/Serraniel/nepfleet-ui/issues/163)) ([b9944a6](https://github.com/Serraniel/nepfleet-ui/commit/b9944a68b257aabf82701b79df1509cc67f1390a))
* progress bars for restores and update runs ([#162](https://github.com/Serraniel/nepfleet-ui/issues/162)) ([f57cb4a](https://github.com/Serraniel/nepfleet-ui/commit/f57cb4a8f6bb2259adf00caf1b7cf042873110a1))
* progress bars show that a long step still runs ([#191](https://github.com/Serraniel/nepfleet-ui/issues/191)) ([2ced1d6](https://github.com/Serraniel/nepfleet-ui/commit/2ced1d6f8081f7c6981aaf5c006a98d11026f7b0))
* reboot a machine from Fleets when it needs one ([#170](https://github.com/Serraniel/nepfleet-ui/issues/170)) ([899e405](https://github.com/Serraniel/nepfleet-ui/commit/899e405d761a81113b7022a347fdf4496dafb554))
* repair a half-done install from Check NepFleet ([#165](https://github.com/Serraniel/nepfleet-ui/issues/165)) ([257bf20](https://github.com/Serraniel/nepfleet-ui/commit/257bf206cbf7ba45e039d9b593037447ea6509c5))
* restart the control daemon from the app after nepfleet is updated ([#189](https://github.com/Serraniel/nepfleet-ui/issues/189)) ([1e303c2](https://github.com/Serraniel/nepfleet-ui/commit/1e303c21495df643e7c6faaa0e984dccfc89ec14))
* say what a template needs that isn't on the host, and offer it ([#173](https://github.com/Serraniel/nepfleet-ui/issues/173)) ([245e6be](https://github.com/Serraniel/nepfleet-ui/commit/245e6be1b9309ea382445562859be41c0715d0ac))
* scheduled tasks on the stack page, with Run now ([#263](https://github.com/Serraniel/nepfleet-ui/issues/263)) ([1d3a9a8](https://github.com/Serraniel/nepfleet-ui/commit/1d3a9a8d181bebd35d9aa4be7bf37c986594bfb2))
* show Arch news since a machine's last upgrade ([#168](https://github.com/Serraniel/nepfleet-ui/issues/168)) ([431ff75](https://github.com/Serraniel/nepfleet-ui/commit/431ff75d02fbf8a4406dcd1a1f4502688c0a088e))
* **sign-on:** pick the fleet's provider and each stack's sign-on ([#218](https://github.com/Serraniel/nepfleet-ui/issues/218)) ([0e627ae](https://github.com/Serraniel/nepfleet-ui/commit/0e627ae5552cb49d4d40ee9da3bc90d177baa43a))
* spinners while actions run and areas load ([#150](https://github.com/Serraniel/nepfleet-ui/issues/150)) ([4b00f0c](https://github.com/Serraniel/nepfleet-ui/commit/4b00f0cd8ef11dac457cd78b8ceddac627289d01))
* **stacks:** hide what the signed-in person's role doesn't allow ([#262](https://github.com/Serraniel/nepfleet-ui/issues/262)) ([d1efbd5](https://github.com/Serraniel/nepfleet-ui/commit/d1efbd5a96ae0252af2757a9f8043801818d5063))
* **stacks:** remove a stack from its page ([#229](https://github.com/Serraniel/nepfleet-ui/issues/229)) ([86cfadc](https://github.com/Serraniel/nepfleet-ui/commit/86cfadc8d020f790e8134ba55ce38666d5cc7198))
* **stacks:** run a command in a container from the stack page ([#257](https://github.com/Serraniel/nepfleet-ui/issues/257)) ([8979c7c](https://github.com/Serraniel/nepfleet-ui/commit/8979c7c4468f775c5ad043cad79d88a313396618))
* **stacks:** show how the stack's automatic updates went ([#255](https://github.com/Serraniel/nepfleet-ui/issues/255)) ([e3dc361](https://github.com/Serraniel/nepfleet-ui/commit/e3dc3614c8dc8ebd4561fbc157699633b590f97d))
* **stacks:** show what runs against the fleet repository ([#252](https://github.com/Serraniel/nepfleet-ui/issues/252)) ([8a4c1b5](https://github.com/Serraniel/nepfleet-ui/commit/8a4c1b52722e2e65689a8b2fa27d9bccc4865791))
* start a stopped NepFleet from the doctor's result ([#158](https://github.com/Serraniel/nepfleet-ui/issues/158)) ([b003b6e](https://github.com/Serraniel/nepfleet-ui/commit/b003b6e90dd178de6dddbd1af10533b78c0dbc92))
* **sync:** set up repository mirrors in the app ([#220](https://github.com/Serraniel/nepfleet-ui/issues/220)) ([3e42adf](https://github.com/Serraniel/nepfleet-ui/commit/3e42adf5474a2851310792ba28882a301aba8da8))
* take a stack's image updates from the Updates page ([#185](https://github.com/Serraniel/nepfleet-ui/issues/185)) ([4ac1d3a](https://github.com/Serraniel/nepfleet-ui/commit/4ac1d3a8364c13f92d9696b3c04e2b1fc7cbe741))
* **templates:** required inputs first, optional settings collapsed ([#210](https://github.com/Serraniel/nepfleet-ui/issues/210)) ([d633093](https://github.com/Serraniel/nepfleet-ui/commit/d6330937e8c07d4547739950fa21f9fdf156eb82))
* the stack page shows the stack's domain ([#193](https://github.com/Serraniel/nepfleet-ui/issues/193)) ([fbf1b33](https://github.com/Serraniel/nepfleet-ui/commit/fbf1b33916b6379b7326fc7170ea2b8da43680ba))
* the wizard shows input help for the current choice ([#151](https://github.com/Serraniel/nepfleet-ui/issues/151)) ([6092318](https://github.com/Serraniel/nepfleet-ui/commit/609231873e564ca69ca42daaca6a2f084e8279df))
* turn off a machine's SSH password logins from Fleets ([#174](https://github.com/Serraniel/nepfleet-ui/issues/174)) ([2ac8612](https://github.com/Serraniel/nepfleet-ui/commit/2ac861203ff87f9b797eba0359f236f5ec35cd53))
* **ui:** fleet picker to show all fleets or one ([#224](https://github.com/Serraniel/nepfleet-ui/issues/224)) ([38fb12d](https://github.com/Serraniel/nepfleet-ui/commit/38fb12d5e516eb78a0c47d50bd157bf48b18177c))
* **ui:** show stacks that need attention, and how to fix them ([#228](https://github.com/Serraniel/nepfleet-ui/issues/228)) ([cbb214e](https://github.com/Serraniel/nepfleet-ui/commit/cbb214ecc69087e63cf9bf797a3b17259900df1f))
* **ui:** unlock prompt on every page, version skew banner, no racing restarts ([#225](https://github.com/Serraniel/nepfleet-ui/issues/225)) ([f551222](https://github.com/Serraniel/nepfleet-ui/commit/f551222732d23ac395505cd776f8b71ddb649796))
* update a machine's packages from Fleets, as a reviewed plan ([#169](https://github.com/Serraniel/nepfleet-ui/issues/169)) ([fe78ed0](https://github.com/Serraniel/nepfleet-ui/commit/fe78ed04227d3e026d3de91dc51bc81d1c0037cf))
* **updates:** apply all manual stacks' pending changes ([#217](https://github.com/Serraniel/nepfleet-ui/issues/217)) ([77814ce](https://github.com/Serraniel/nepfleet-ui/commit/77814ce321a0548591f20fa7caa29c808c4783bb))


### Bug Fixes

* accept update and start setup plans; doctor list with repeated check names ([#164](https://github.com/Serraniel/nepfleet-ui/issues/164)) ([b3ff68f](https://github.com/Serraniel/nepfleet-ui/commit/b3ff68ff32919d584ee0e6c1be090e21bff5dd59))
* **backends:** wrap a long backend address inside its card ([#209](https://github.com/Serraniel/nepfleet-ui/issues/209)) ([087f579](https://github.com/Serraniel/nepfleet-ui/commit/087f579206ff3e783483cc610f5f7b0ffe2f0e1c))
* **deps:** url 2.5.9 and cookie 0.18.3 (RUSTSEC-2026-0592, RUSTSEC-2026-0594) ([#208](https://github.com/Serraniel/nepfleet-ui/issues/208)) ([6d66211](https://github.com/Serraniel/nepfleet-ui/commit/6d662116cb20032c08b9db0bdf7a0c7557f8f0d2))
* dialogs no longer loop when they open ([#156](https://github.com/Serraniel/nepfleet-ui/issues/156)) ([73b365c](https://github.com/Serraniel/nepfleet-ui/commit/73b365c5663ba94f99b629598d0fffa1ba66a473))
* don't call old package lists up to date ([#180](https://github.com/Serraniel/nepfleet-ui/issues/180)) ([46fec83](https://github.com/Serraniel/nepfleet-ui/commit/46fec831413546d22e725bec8045f43e5f761e5c))
* events are loaded one at a time and never listed twice ([#147](https://github.com/Serraniel/nepfleet-ui/issues/147)) ([3506bd4](https://github.com/Serraniel/nepfleet-ui/commit/3506bd4cfe6d89dc738fee6c7259f7a9c46b8120))
* **fleets:** say when a check failed ([#227](https://github.com/Serraniel/nepfleet-ui/issues/227)) ([0aceca6](https://github.com/Serraniel/nepfleet-ui/commit/0aceca65517592aebe579852a5a512143666586d))
* Maintenance points to Features when no Uptime Kuma runs ([#181](https://github.com/Serraniel/nepfleet-ui/issues/181)) ([b38cc30](https://github.com/Serraniel/nepfleet-ui/commit/b38cc3017a3d54ca4e2e8a5711a5d1986e91d900))
* notice a stopped control daemon, and start it again ([#149](https://github.com/Serraniel/nepfleet-ui/issues/149)) ([9dd3b1e](https://github.com/Serraniel/nepfleet-ui/commit/9dd3b1e128bf752b79316a0ca06eb20d351fb6de))
* **notifications:** summarise a backlog, pair outages, group repeats ([#230](https://github.com/Serraniel/nepfleet-ui/issues/230)) ([8d06d56](https://github.com/Serraniel/nepfleet-ui/commit/8d06d56d0eca8f9f6c88732dcd23a723e106460b))
* **packaging:** never build an old main when updating the clone failed ([#223](https://github.com/Serraniel/nepfleet-ui/issues/223)) ([350d853](https://github.com/Serraniel/nepfleet-ui/commit/350d853532fb8b70a3a1d7e90640c93a5c687fd2))
* plan the asked setup again after unlocking a key ([#190](https://github.com/Serraniel/nepfleet-ui/issues/190)) ([8e37e8c](https://github.com/Serraniel/nepfleet-ui/commit/8e37e8c17dec57775e33ee1de33ca553c77bd8ae))
* progress bars aren't full while the last step runs; one look for Close ([#199](https://github.com/Serraniel/nepfleet-ui/issues/199)) ([1dca144](https://github.com/Serraniel/nepfleet-ui/commit/1dca1441fee753f14fb2708c11f982711e6daaf0))
* **sync:** don't call a fleet without a remote misconfigured ([#211](https://github.com/Serraniel/nepfleet-ui/issues/211)) ([33f6e95](https://github.com/Serraniel/nepfleet-ui/commit/33f6e958e47891c2434f1d3acb67dcd9a8fef4db))
* **sync:** tell a fleet without a remote from one that doesn't sync ([#212](https://github.com/Serraniel/nepfleet-ui/issues/212)) ([ad5698c](https://github.com/Serraniel/nepfleet-ui/commit/ad5698cf2014f98ebd5757baad30dbde1bcb714d))
* **ui:** errors say the server's reason, not only the status ([#221](https://github.com/Serraniel/nepfleet-ui/issues/221)) ([63c4456](https://github.com/Serraniel/nepfleet-ui/commit/63c445630aa1ad3c75e00f24affca02fe56662be))


### Dependencies

* Bump node from `0b8e30c` to `454d0b0` ([#237](https://github.com/Serraniel/nepfleet-ui/issues/237)) ([e1110a2](https://github.com/Serraniel/nepfleet-ui/commit/e1110a2926a0ee1c69820f31edbde23dffb20944))
* Bump node from `454d0b0` to `86e5f87` ([#243](https://github.com/Serraniel/nepfleet-ui/issues/243)) ([46955d3](https://github.com/Serraniel/nepfleet-ui/commit/46955d3c293703419d589c835693436e5e1f99c3))
* Bump node from `6bd9ab4` to `0b8e30c` ([#236](https://github.com/Serraniel/nepfleet-ui/issues/236)) ([20223d8](https://github.com/Serraniel/nepfleet-ui/commit/20223d85e7fd30d7f3dfe8c6e374fdf5e00ed3e6))
* Bump node from `86e5f87` to `5f34ae8` ([#251](https://github.com/Serraniel/nepfleet-ui/issues/251)) ([26dc164](https://github.com/Serraniel/nepfleet-ui/commit/26dc164d20dc889faa121308a269925b9415a3df))
* Bump node from `8996bb5` to `6bd9ab4` ([#176](https://github.com/Serraniel/nepfleet-ui/issues/176)) ([ced83a3](https://github.com/Serraniel/nepfleet-ui/commit/ced83a33dc4c85a6bd50231745260cfa51c670c3))
* Bump tauri from 2.12.5 to 2.12.7 in /src-tauri ([#203](https://github.com/Serraniel/nepfleet-ui/issues/203)) ([9f01b21](https://github.com/Serraniel/nepfleet-ui/commit/9f01b21e5d257b4ac7aebcd9d86890b8ec263da4))
* Bump tauri-build from 2.7.4 to 2.7.6 in /src-tauri ([#205](https://github.com/Serraniel/nepfleet-ui/issues/205)) ([e46db42](https://github.com/Serraniel/nepfleet-ui/commit/e46db4213d3a8216e4869c467824b41c7c0d91e6))
* Bump the runtime group across 1 directory with 2 updates ([#177](https://github.com/Serraniel/nepfleet-ui/issues/177)) ([d38e5ca](https://github.com/Serraniel/nepfleet-ui/commit/d38e5ca3e133bde56c85db1545e5ae2557ac4a56))
* Bump the runtime group with 2 updates ([#239](https://github.com/Serraniel/nepfleet-ui/issues/239)) ([e42e412](https://github.com/Serraniel/nepfleet-ui/commit/e42e412c5d89b03e48b67ffa4553577e10437b20))
* Bump the runtime group with 2 updates ([#247](https://github.com/Serraniel/nepfleet-ui/issues/247)) ([26197c8](https://github.com/Serraniel/nepfleet-ui/commit/26197c890c6e235ff6a9d58840bb021df8a4eb53))
* Bump the runtime group with 3 updates ([#204](https://github.com/Serraniel/nepfleet-ui/issues/204)) ([4fe5f05](https://github.com/Serraniel/nepfleet-ui/commit/4fe5f05d71b270a13cbb4b2a0c24109dbac7910c))
* Bump the runtime group with 3 updates ([#233](https://github.com/Serraniel/nepfleet-ui/issues/233)) ([6db9872](https://github.com/Serraniel/nepfleet-ui/commit/6db9872f61411b6e159393c00c19399c2692b64f))
* update serde_json to 1.0.157 ([#242](https://github.com/Serraniel/nepfleet-ui/issues/242)) ([7a28867](https://github.com/Serraniel/nepfleet-ui/commit/7a288677f775d106b53605ad5298a4fa6cb03568))

## [0.3.4](https://github.com/Serraniel/nepfleet-ui/compare/v0.3.3...v0.3.4) (2026-11-14)


### Bug Fixes

* **fleets:** unlock one SSH key, then try again, before asking for the next ([#138](https://github.com/Serraniel/nepfleet-ui/issues/138)) ([db0a346](https://github.com/Serraniel/nepfleet-ui/commit/db0a34602c9933891e5e4976f856ed03bfb7479c))
* page actions are buttons, not link-like ghost buttons ([#143](https://github.com/Serraniel/nepfleet-ui/issues/143)) ([9a4ffd3](https://github.com/Serraniel/nepfleet-ui/commit/9a4ffd35b95a2405e3feff5f242aecaf4bb4ca35))
* the sidebar stays in place, its footer always visible ([#144](https://github.com/Serraniel/nepfleet-ui/issues/144)) ([f532768](https://github.com/Serraniel/nepfleet-ui/commit/f53276864c184e32a1103c9d3657415cbd67da62))

## [0.3.3](https://github.com/Serraniel/nepfleet-ui/compare/v0.3.2...v0.3.3) (2026-11-14)


### Chores

* release 0.3.3 ([#135](https://github.com/Serraniel/nepfleet-ui/issues/135)) ([0160163](https://github.com/Serraniel/nepfleet-ui/commit/0160163a661b13ba8badb0d96aca98753839484e))

## [0.3.2](https://github.com/Serraniel/nepfleet-ui/compare/v0.3.1...v0.3.2) (2026-11-14)


### Bug Fixes

* **access:** offer the age key backup only when signed in as a person ([#130](https://github.com/Serraniel/nepfleet-ui/issues/130)) ([c7bbe4f](https://github.com/Serraniel/nepfleet-ui/commit/c7bbe4f9d9e28a652d630681e386a0352908edec))
* drop the leftover planned items from the sidebar ([#128](https://github.com/Serraniel/nepfleet-ui/issues/128)) ([980e2c3](https://github.com/Serraniel/nepfleet-ui/commit/980e2c3a90ffb71d49b2810f93afa6b40a3c1b91))
* line inline forms up, and style selects and text areas like inputs ([#131](https://github.com/Serraniel/nepfleet-ui/issues/131)) ([6853108](https://github.com/Serraniel/nepfleet-ui/commit/68531087c32c11882c26fd4e0ed7dab74a1fba4b))
* scope errors name the scope needed and the way out, once per backend ([#129](https://github.com/Serraniel/nepfleet-ui/issues/129)) ([9386596](https://github.com/Serraniel/nepfleet-ui/commit/93865961416da28a86150c41b191ea30b148cbb1))
* show the app's version, not "dev", in builds without APP_VERSION ([#127](https://github.com/Serraniel/nepfleet-ui/issues/127)) ([e1f6123](https://github.com/Serraniel/nepfleet-ui/commit/e1f61238b325520fe8dcdc58f42cb3f9a4cd11ce))

## [0.3.1](https://github.com/Serraniel/nepfleet-ui/compare/v0.3.0...v0.3.1) (2026-11-14)


### Chores

* release 0.3.1 ([#119](https://github.com/Serraniel/nepfleet-ui/issues/119)) ([a44455b](https://github.com/Serraniel/nepfleet-ui/commit/a44455b95a3f0cfff69ebee35a874b4462694759))

## [0.3.0](https://github.com/Serraniel/nepfleet-ui/compare/v0.2.0...v0.3.0) (2026-11-14)


### Features

* **access:** download the age key, encrypted to your public key ([#96](https://github.com/Serraniel/nepfleet-ui/issues/96)) ([dbd5e06](https://github.com/Serraniel/nepfleet-ui/commit/dbd5e068854a23ad7fe23aa77652f6947c4f75de))
* **access:** manage API tokens from the app ([#88](https://github.com/Serraniel/nepfleet-ui/issues/88)) ([4a9f86e](https://github.com/Serraniel/nepfleet-ui/commit/4a9f86e88a752e88ae7527a13a309fc3157fc759))
* **access:** manage people and their passkeys from the app ([#92](https://github.com/Serraniel/nepfleet-ui/issues/92)) ([0f2b51b](https://github.com/Serraniel/nepfleet-ui/commit/0f2b51bcfde4937482f6f21ec2108efa63dce297))
* **features:** enable NepFleet's opt-in features from the app ([#87](https://github.com/Serraniel/nepfleet-ui/issues/87)) ([af9185c](https://github.com/Serraniel/nepfleet-ui/commit/af9185cb93a0cc6db7b59f6fbf3a415b76cf7035))
* **fleets:** ask for the sudo password in the setup dialog ([#79](https://github.com/Serraniel/nepfleet-ui/issues/79)) ([571eeef](https://github.com/Serraniel/nepfleet-ui/commit/571eeefaa634c563adb9c2d0d64d923505836fa4))
* **fleets:** set up a machine's network mounts from the app ([#102](https://github.com/Serraniel/nepfleet-ui/issues/102)) ([41b2cff](https://github.com/Serraniel/nepfleet-ui/commit/41b2cff1ea02e6e41db597cbb2f613f0a1fd1f23))
* **fleets:** unlock SSH keys with a passphrase from the app ([#83](https://github.com/Serraniel/nepfleet-ui/issues/83)) ([688a2b2](https://github.com/Serraniel/nepfleet-ui/commit/688a2b2c90588a29817b3a94cb46f0f783647136))
* **health:** see and run a backend's repository mirrors ([#97](https://github.com/Serraniel/nepfleet-ui/issues/97)) ([49a59df](https://github.com/Serraniel/nepfleet-ui/commit/49a59df0d4bb85033025025780c84d9e6c8bf2a9))
* **health:** the hosts' doctor and security checks in the app ([#91](https://github.com/Serraniel/nepfleet-ui/issues/91)) ([61fc194](https://github.com/Serraniel/nepfleet-ui/commit/61fc194cdda7645fd95be8857cab6f0e9406b60f))
* **import:** import running Compose projects as stacks from the app ([#101](https://github.com/Serraniel/nepfleet-ui/issues/101)) ([6ba136c](https://github.com/Serraniel/nepfleet-ui/commit/6ba136c5c842f6496b6437503c6907d2060a1393))
* **native:** a prototype desktop app with native Qt controls ([#82](https://github.com/Serraniel/nepfleet-ui/issues/82)) ([bf09a69](https://github.com/Serraniel/nepfleet-ui/commit/bf09a69d83bf975998dc56dc07e7c59075376067))
* **notifications:** events from the backends in the browser, without the daemon ([#98](https://github.com/Serraniel/nepfleet-ui/issues/98)) ([fa285df](https://github.com/Serraniel/nepfleet-ui/commit/fa285dfbb07acc5f3522899a79156b2e7093ae62))
* **notifications:** send a test message to a backend's channels ([#89](https://github.com/Serraniel/nepfleet-ui/issues/89)) ([2abfe25](https://github.com/Serraniel/nepfleet-ui/commit/2abfe253408ce23207e5c942b959a19e5cab3b0e))
* **stacks:** allow picked egress destinations from the stack's page ([#93](https://github.com/Serraniel/nepfleet-ui/issues/93)) ([2fb3346](https://github.com/Serraniel/nepfleet-ui/commit/2fb3346480fd61abf95f2104a470654c023255f7))
* **stacks:** download a stack's or the fleet's SBOM ([#90](https://github.com/Serraniel/nepfleet-ui/issues/90)) ([ee8a0c4](https://github.com/Serraniel/nepfleet-ui/commit/ee8a0c49e3b20abe31f742283f345b46cbbe9be4))
* **stacks:** find a catalogue template for a plain stack ([#99](https://github.com/Serraniel/nepfleet-ui/issues/99)) ([1de08da](https://github.com/Serraniel/nepfleet-ui/commit/1de08da15f522c228e10f9332a618ddeaa81ccbd))
* **stacks:** restore a stack's volumes from a backup in the app ([#100](https://github.com/Serraniel/nepfleet-ui/issues/100)) ([ab7cba0](https://github.com/Serraniel/nepfleet-ui/commit/ab7cba01b0fd7c525c73c00b57e4e7918ad37545))
* **stacks:** set, replace and remove a stack's secrets ([#86](https://github.com/Serraniel/nepfleet-ui/issues/86)) ([54bc401](https://github.com/Serraniel/nepfleet-ui/commit/54bc401bc949a0c9b2cab0be09bef0e12fa50466))
* **stacks:** view a stack's rendered files, secrets masked ([#94](https://github.com/Serraniel/nepfleet-ui/issues/94)) ([9abbca5](https://github.com/Serraniel/nepfleet-ui/commit/9abbca578d3a41d1fdd2db1ba50a0d0f497f7e20))
* **sync:** show each server's Git sync and sync on demand ([#85](https://github.com/Serraniel/nepfleet-ui/issues/85)) ([02030f2](https://github.com/Serraniel/nepfleet-ui/commit/02030f28db19ee0448d386e4b5d74b93ea173bed))
* **templates:** create a stack from the template wizard ([#84](https://github.com/Serraniel/nepfleet-ui/issues/84)) ([c00565d](https://github.com/Serraniel/nepfleet-ui/commit/c00565d98c2a44188da3e7419fd075506c7617a1))
* **updates:** run a backend's updates now and follow the log ([#95](https://github.com/Serraniel/nepfleet-ui/issues/95)) ([c662322](https://github.com/Serraniel/nepfleet-ui/commit/c662322b631d123f27a2f2704085b3a5749330fb))


### Bug Fixes

* **fleets:** offer Connect only where NepFleet runs ([#77](https://github.com/Serraniel/nepfleet-ui/issues/77)) ([12dcbe2](https://github.com/Serraniel/nepfleet-ui/commit/12dcbe27bfebe0f810a03d647bc7c812d5660771))

## [0.2.0](https://github.com/Serraniel/nepfleet-ui/compare/v0.1.0...v0.2.0) (2026-11-13)


### Features

* Arch package for the desktop app ([#68](https://github.com/Serraniel/nepfleet-ui/issues/68)) ([6365c66](https://github.com/Serraniel/nepfleet-ui/commit/6365c665b90d70c3980513d580b5ba67d188da7f))
* **desktop:** installers for every release, with the nepfleet command inside ([#75](https://github.com/Serraniel/nepfleet-ui/issues/75)) ([92d1321](https://github.com/Serraniel/nepfleet-ui/commit/92d13216a75f79da7fba028205b0666c1a5f76ba))
* **desktop:** tray icon, and a second start shows the window ([#74](https://github.com/Serraniel/nepfleet-ui/issues/74)) ([b59cdf9](https://github.com/Serraniel/nepfleet-ui/commit/b59cdf935ec488a522d5aac48ab32e8f0143c309))
* edit a stack's files and save them as a commit ([#70](https://github.com/Serraniel/nepfleet-ui/issues/70)) ([cb4c5fa](https://github.com/Serraniel/nepfleet-ui/commit/cb4c5fa55409b72413802d6e20f3d8a9b30aa340))
* filter stacks by state ([#71](https://github.com/Serraniel/nepfleet-ui/issues/71)) ([9451ddd](https://github.com/Serraniel/nepfleet-ui/commit/9451dddb9a816453c1633f6813676e7a3460ac78))
* prepare a machine and install NepFleet from the Fleets page ([#69](https://github.com/Serraniel/nepfleet-ui/issues/69)) ([a645485](https://github.com/Serraniel/nepfleet-ui/commit/a645485bc53e647063f373df1bcaadf0c1e5a0d4))


### Bug Fixes

* point SSH addresses to the Fleets page ([#64](https://github.com/Serraniel/nepfleet-ui/issues/64)) ([fce2291](https://github.com/Serraniel/nepfleet-ui/commit/fce2291576a5b21fff8748306061615db5bad5a9))


### Dependencies

* Bump node from `c6ad9e9` to `8996bb5` ([#67](https://github.com/Serraniel/nepfleet-ui/issues/67)) ([6c3888b](https://github.com/Serraniel/nepfleet-ui/commit/6c3888b689ecc5d11d54c5220c04af4cb8c43775))

## 0.1.0 (2026-11-08)


### Features

* apply a reviewed plan from the stack page ([#41](https://github.com/Serraniel/nepfleet-ui/issues/41)) ([2e8e875](https://github.com/Serraniel/nepfleet-ui/commit/2e8e8759ec974e6e62f7bf4a1bbadd9cb1c7c446))
* check a stack's images for updates from its page ([#58](https://github.com/Serraniel/nepfleet-ui/issues/58)) ([02fc181](https://github.com/Serraniel/nepfleet-ui/commit/02fc181eca274276031c06c284fd8aba0eae88e3))
* design system: tokens, components and a showcase page ([#33](https://github.com/Serraniel/nepfleet-ui/issues/33)) ([e807c9b](https://github.com/Serraniel/nepfleet-ui/commit/e807c9b5d4e5f145119d88a0cc3b149951f00016))
* desktop app for Linux, Windows and macOS ([#46](https://github.com/Serraniel/nepfleet-ui/issues/46)) ([2492465](https://github.com/Serraniel/nepfleet-ui/commit/249246521e012e6158ebd40f47aafe2d5441bddf))
* initial version ([3dd7a61](https://github.com/Serraniel/nepfleet-ui/commit/3dd7a61d41a2f323893e9660752e386f2fd6824f))
* link a stack to its address, logs and monitors ([#54](https://github.com/Serraniel/nepfleet-ui/issues/54)) ([af8b92d](https://github.com/Serraniel/nepfleet-ui/commit/af8b92d9714ee5af38ebf6f0c98bad6dab091060))
* local mode, manage all fleets through the control daemon ([#44](https://github.com/Serraniel/nepfleet-ui/issues/44)) ([8708029](https://github.com/Serraniel/nepfleet-ui/commit/87080295be92d2c51275ccc7a0293ffbef99e0e9))
* maintenance view across backends ([#60](https://github.com/Serraniel/nepfleet-ui/issues/60)) ([f1d6fb5](https://github.com/Serraniel/nepfleet-ui/commit/f1d6fb5c5ab30d1775e1a929aae3ad75d0fde07b))
* notifications in the web and desktop app ([#49](https://github.com/Serraniel/nepfleet-ui/issues/49)) ([0ba34eb](https://github.com/Serraniel/nepfleet-ui/commit/0ba34eb7cd86c2d615fa521139d22a2a943bf0ba))
* plan view shows the stack's egress mode ([#57](https://github.com/Serraniel/nepfleet-ui/issues/57)) ([a66b8c1](https://github.com/Serraniel/nepfleet-ui/commit/a66b8c15b13c9437d36afce9b64b83d941f9d0fe))
* review and take image updates from a stack's page ([#59](https://github.com/Serraniel/nepfleet-ui/issues/59)) ([2a5c087](https://github.com/Serraniel/nepfleet-ui/commit/2a5c0877ac9c7805faa4e017c41a59ef5397c41a))
* roll a stack back from its history ([#50](https://github.com/Serraniel/nepfleet-ui/issues/50)) ([6fb5c83](https://github.com/Serraniel/nepfleet-ui/commit/6fb5c83f7e36437d66c4e321b386b4af6b566ff8))
* show what a stack's egress recorded or refused ([#61](https://github.com/Serraniel/nepfleet-ui/issues/61)) ([0c4c1e9](https://github.com/Serraniel/nepfleet-ui/commit/0c4c1e9f6c6745e0ad96c43e7438230a198f4f32))
* show which stacks use each other's values ([#55](https://github.com/Serraniel/nepfleet-ui/issues/55)) ([e7133c6](https://github.com/Serraniel/nepfleet-ui/commit/e7133c6006ba32617a4c0a2f9aa1e654afb34b02))
* sign in through an identity provider ([#53](https://github.com/Serraniel/nepfleet-ui/issues/53)) ([4f28c03](https://github.com/Serraniel/nepfleet-ui/commit/4f28c03b9daa7c53e4a12b0e48fa891a3cfa4871))
* sign in to a backend with a passkey ([#51](https://github.com/Serraniel/nepfleet-ui/issues/51)) ([f6a33f4](https://github.com/Serraniel/nepfleet-ui/commit/f6a33f4205db933cd41367c6f76adc9035ff1525))
* sign in with a code when no passkey is at hand ([#52](https://github.com/Serraniel/nepfleet-ui/issues/52)) ([eedd26f](https://github.com/Serraniel/nepfleet-ui/commit/eedd26fb65570a6659f38b078dd0a1e928be557c))
* stack list across backends with API tokens ([#38](https://github.com/Serraniel/nepfleet-ui/issues/38)) ([b30d7d9](https://github.com/Serraniel/nepfleet-ui/commit/b30d7d9a3e12f707b9d22d26af318b2f2790ef4c))
* stack page with pending changes and history ([#39](https://github.com/Serraniel/nepfleet-ui/issues/39)) ([032c101](https://github.com/Serraniel/nepfleet-ui/commit/032c10114a16447a3c9ef72abcced387e6513510))
* template catalogue and input wizard ([#40](https://github.com/Serraniel/nepfleet-ui/issues/40)) ([49d02ed](https://github.com/Serraniel/nepfleet-ui/commit/49d02eda10bd887ef8f25d73d8ef39ebb4c62eea))
* theme follows the system, with a light or dark override ([#30](https://github.com/Serraniel/nepfleet-ui/issues/30)) ([4642be1](https://github.com/Serraniel/nepfleet-ui/commit/4642be1f73fe5d1cf39736a2ed5c92918a0d1275))
* updates page across every stack ([#62](https://github.com/Serraniel/nepfleet-ui/issues/62)) ([7d91f8c](https://github.com/Serraniel/nepfleet-ui/commit/7d91f8c1dc061d74123a3c720e65a7feac47a7da))
* verify with a passkey before adding one, when the backend asks ([#56](https://github.com/Serraniel/nepfleet-ui/issues/56)) ([e9a2df8](https://github.com/Serraniel/nepfleet-ui/commit/e9a2df8887c5c02445ca209dfd45331749b4c28b))
