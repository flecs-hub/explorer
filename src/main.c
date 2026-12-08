#include "flecs_explorer.h"
#include "stdio.h"

#ifdef __EMSCRIPTEN__
#include <emscripten.h>
#else
#define EMSCRIPTEN_KEEPALIVE
#endif

#define PLAYGROUND_SCENE "etc/scenes/default.flecs"
#define PLAYGROUND_SCENE_ENTITY "etc.scenes.default\\.flecs"

#ifdef __EMSCRIPTEN__
EM_JS(bool, has_startup_script_param, (), {
    if (typeof window === "undefined" || typeof URLSearchParams === "undefined") {
        return false;
    }

    const params = new URLSearchParams(window.location.search || "");
    return params.has("code") || params.has("code_url");
});
#else
static
bool has_startup_script_param(void) {
    return false;
}
#endif

EMSCRIPTEN_KEEPALIVE
bool flecs_explorer_has_canvas(void) {
    return true;
}

static
int playground_run(
    ecs_world_t *world,
    ecs_app_desc_t *desc)
{
    (void)desc;
    return box_app_run(world);
}

EMSCRIPTEN_KEEPALIVE
int main() {
    ecs_world_t *world = ecs_init();
    if (!world) {
        ecs_err("failed to create world");
        return -1;
    }

    ECS_IMPORT(world, FlecsUnits);
    ECS_IMPORT(world, Box);
    ecs_enable(world, ecs_id(FlecsStats), true);

    ecs_doc_set_name(world, EcsWorld, "Playground");

    if (!has_startup_script_param()) {
        App *app = ecs_singleton_ensure(world, App);
        ecs_os_free(app->scene);
        app->scene = ecs_os_strdup(PLAYGROUND_SCENE);
        ecs_singleton_modified(world, App);
    } else {
        ecs_entity_t script = ecs_script(world, {
            .entity = ecs_entity(world, { .name = PLAYGROUND_SCENE_ENTITY }),
            .code = ""
        });
        EcsScript *s = ecs_ensure(world, script, EcsScript);
        ecs_os_strset(&s->filename, PLAYGROUND_SCENE);
    }

    ecs_app_set_run_action(playground_run);

    return ecs_app_run(world, &(ecs_app_desc_t){
        .enable_rest = true,
        .enable_stats = true
    });
}
