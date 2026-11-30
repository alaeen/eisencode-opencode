{
  lib,
  stdenvNoCC,
  callPackage,
  bun,
  nodejs,
  sysctl,
  makeBinaryWrapper,
  models-dev,
  ripgrep,
  wayland,
  installShellFiles,
  versionCheckHook,
  writableTmpDirAsHomeHook,
  node_modules ? callPackage ./node_modules.nix { },
}:
stdenvNoCC.mkDerivation (finalAttrs: {
  pname = "eisencode";
  inherit (node_modules) version src;
  inherit node_modules;

  nativeBuildInputs = [
    bun
    nodejs # for patchShebangs node_modules
    installShellFiles
    makeBinaryWrapper
    models-dev
    writableTmpDirAsHomeHook
  ];

  postPatch = ''
    # NOTE: Relax Bun version check to be a warning instead of an error
    substituteInPlace packages/script/src/index.ts \
      --replace-fail 'throw new Error(`This script requires bun@''${expectedBunVersionRange}' \
                     'console.warn(`Warning: This script requires bun@''${expectedBunVersionRange}'
  '';

  configurePhase = ''
    runHook preConfigure

    cp -R ${finalAttrs.node_modules}/. .
    patchShebangs node_modules
    patchShebangs packages/*/node_modules

    runHook postConfigure
  '';

  env.MODELS_DEV_API_JSON = "${models-dev}/dist/_api.json";
  env.EISENCODE_DISABLE_MODELS_FETCH = true;
  env.EISENCODE_VERSION = finalAttrs.version;
  env.EISENCODE_CHANNEL = "prod";
  env.NODE_OPTIONS = "--max-old-space-size=4096";

  buildPhase = ''
    runHook preBuild

    cd ./packages/cli
    bun --bun ./script/build.ts --single --skip-install

    runHook postBuild
  '';

  installPhase = ''
    runHook preInstall

    install -Dm755 dist/cli-*/bin/eisencode $out/bin/eisencode

    # OpenTUI dlopens Wayland for clipboard images.
    wrapProgram $out/bin/eisencode \
      --prefix PATH : ${
        lib.makeBinPath (
          [
            ripgrep
          ]
          # bun runs sysctl to detect if running on rosetta2
          ++ lib.optional stdenvNoCC.hostPlatform.isDarwin sysctl
        )
      } ${lib.optionalString stdenvNoCC.hostPlatform.isLinux ''
        --prefix LD_LIBRARY_PATH : ${lib.makeLibraryPath [ wayland ]}
      ''}

    ln -s eisencode $out/bin/eisencode2

    runHook postInstall
  '';

  postInstall = lib.optionalString (stdenvNoCC.buildPlatform.canExecute stdenvNoCC.hostPlatform) ''
    # v2 dropped the `completion` subcommand; --completions is the global flag.
    # --completions also accepts sh, which emits the same script as bash.
    # staged to files, substitute below rejects anything that is not a regular file
    $out/bin/eisencode --completions bash > eisencode.bash
    $out/bin/eisencode --completions zsh > _eisencode
    $out/bin/eisencode --completions fish > eisencode.fish

    installShellCompletion --cmd eisencode \
      --bash eisencode.bash \
      --fish eisencode.fish \
      --zsh _eisencode

    # EISENCODE_CLI_NAME is a build-time define, so the eisencode2 copies are
    # renamed rather than regenerated. --replace-fail is a global literal
    # substitution, so any lowercase eisencode that later appears in a
    # description or help text ships as eisencode2 in the eisencode2 copy.
    substitute eisencode.bash eisencode2.bash --replace-fail eisencode eisencode2
    substitute _eisencode _eisencode2 --replace-fail eisencode eisencode2
    substitute eisencode.fish eisencode2.fish --replace-fail eisencode eisencode2

    installShellCompletion --cmd eisencode2 \
      --bash eisencode2.bash \
      --fish eisencode2.fish \
      --zsh _eisencode2
  '';

  nativeInstallCheckInputs = [
    versionCheckHook
    writableTmpDirAsHomeHook
  ];
  doInstallCheck = true;
  versionCheckKeepEnvironment = [ "HOME" "EISENCODE_DISABLE_MODELS_FETCH" ];
  versionCheckProgramArg = "--version";

  passthru = {
    env = finalAttrs.env;
  };

  meta = {
    description = "The open source coding agent";
    homepage = "https://eisencode.waivy.dev";
    license = lib.licenses.mit;
    mainProgram = "eisencode";
    inherit (node_modules.meta) platforms;
  };
})
