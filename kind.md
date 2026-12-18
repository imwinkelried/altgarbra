# KIND — canonical list

Use these exact values in the `kind:` field of files in `src/works/`.
Lowercase, singular, exact spelling. Don't invent new ones without adding
them here first.

- project
- solo exhibition
- group exhibition
- performance
- artists talk
- conference
- installation
- video
- sound
- painting
- sketch
- article
- publication
- book
- poem
  

## How to use

Single kind:
    kind: video

More than one kind:
    kind: [video, painting]

For a work that is part of a larger project, add the project slug too. This means the name of the md file as it appears in src/works:
    project: dni
Do not use Den Norske Idealstaten

On the other hand, if the md is an md for a project (not an artwork), don't say project (no need to indicate it)