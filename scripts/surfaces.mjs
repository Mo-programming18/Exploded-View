/** How each modelled part should take light. Anything not listed uses moulded polymer. */
const all = (surface, names) => Object.fromEntries(names.split(' ').map((name) => [name, surface]))

export const SURFACES = {
  camera: {
    ...all('amber', 'front_element fourth_element rear_element'),
    ...all('glass', 'second_element third_element fifth_element sensor_glass finder_lens_1 finder_lens_2 top_display_glass finder_display_glass'),
    ...all('leather', 'grip front_leather strap_tab'),
    ...all('rubber', 'eyecup'),
    ...all('steel', 'mount_ring mount_screws chrome_sleeve silver_ring spring_latch shoe_rails hot_shoe heat_spreader side_bracket dial_bracket strap_ring tripod_bush case_screw'),
    ...all('gold', 'brass_ring contact_pins shoe_contacts card_door_contacts'),
    ...all('copper', 'front_coil main_coil'),
    ...all('flex', 'upper_flex lower_flex shutter_flex contact_flex side_flex finder_flex finder_board battery_flex'),
    ...all('board', 'main_board board_chips board_parts'),
    ...all('ink', 'hood_mark zoom_scale switch_marks model_mark finder_mark index_dot battery_marks'),
    ...all('screen', 'rear_screen_glass finder_display top_display'),
    ...all('satin', 'front_ring filter_ring zoom_barrel switch_barrel helicoid rear_ring rear_cell mode_dial front_dial rear_dial shutter_button sensor_frame'),
    ...all('steel', 'lens_mount strap_post'),
    ...all('rubber', 'port_door'),
    ...all('ink', 'port_marks'),
    sensor: 'sensor',
    battery: 'cell',
  },
  phone: {
    ...all('anodised', 'back_shell camera_rings mid_frame side_frame button_upper button_lower button_screws back_panel antenna_bands'),
    ...all('steel', 'camera_bracket mid_frame_posts coil_magnets coil_pin board_connectors board_screws lower_shield lower_screws shield_trim shield_screws button_bracket screen_panel'),
    ...all('gold', 'camera_contacts bottom_contacts board_gold'),
    ...all('copper', 'mid_frame_brackets coil_winding heat_spreader'),
    ...all('board', 'logic_board board_chips board_passives processor'),
    ...all('ink', 'processor_label battery_label back_logo'),
    ...all('screen', 'camera_elements depth_sensor screen_glass screen_display'),
    battery: 'cell',
  },
}
