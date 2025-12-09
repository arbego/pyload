# -*- coding: utf-8 -*-

import flask

from .helpers import parse_permissions, parse_userdata


#: do we really need this?!
def pre_processor():
    user = parse_userdata()
    perms = parse_permissions()
    status = {}
    captcha = False
    update = False
    plugins = False

    api = flask.current_app.config["PYLOAD_API"]
    default_extraction_path = ""
    extract_addon_enabled = False

    if user["is_authenticated"]:
        status = api.status_server()
        captcha = api.is_captcha_waiting()

        # check if update check is available
        info = api.get_info_by_plugin("UpdateManager")
        if info:
            update = info["pyload"] == "True"
            plugins = info["plugins"] == "True"

        # Check if ExtractArchive addon is enabled
        try:
            active_plugins = api.pyload.addon_manager.active_plugins()
            extract_addon_enabled = any(p.__name__ == "ExtractArchive" for p in active_plugins)
            if extract_addon_enabled:
                # Get extraction destination from ExtractArchive addon config
                extract_dest = api.pyload.config.get_plugin("ExtractArchive", "destination")
                if extract_dest:
                    default_extraction_path = str(extract_dest)
                else:
                    # Fallback to default download directory if no extraction path is set
                    download_dir = api.pyload.config.get("general", "storage_folder")
                    if download_dir:
                        default_extraction_path = str(download_dir)
        except Exception as e:
            print(f"DEBUG: Error checking ExtractArchive addon: {e}")
            pass

    return {
        "user": user,
        "status": status,
        "captcha": captcha,
        "perms": perms,
        "url": flask.request.url,
        "update": update,
        "plugins": plugins,
        "default_extraction_path": default_extraction_path,
        "extract_addon_enabled": extract_addon_enabled,
    }


CONTEXT_PROCESSORS = [pre_processor]
