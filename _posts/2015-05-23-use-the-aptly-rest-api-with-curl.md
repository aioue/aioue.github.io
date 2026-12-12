---
layout: post
title: Use the aptly REST API with curl
description: "curl calls for the aptly REST API: upload and import a package, update the published repo, find and delete a package by key, unpublish, and list repos."
date: '2015-05-23 01:56:35'
last_modified_at: '2026-07-31'
hidden: false
---

[aptly](http://www.aptly.info/) is good. Very good. If you've [got it installed](http://aioue.net/2015/05/23/install-aptly-with-ansible/), use the REST API to get your work done.


* add package to an aptly repo

  Given a package called `apackage.deb` and repo `arepo` that we've got on the aptly server itself for convenience, let's get that up onto our aptly repo using the API.

  * upload a local file to aptly's staging area

    ```shell
    curl -v -X POST -F file=@apackage.deb http://localhost:8080/api/files/apackage
    ```

  * import everything in that directory to a local repo

    ```shell
    curl -v -X POST http://localhost:8080/api/repos/arepo/file/apackage
    ```

  * update the published repo from the local repo

    ```shell
    curl -v -X PUT -H 'Content-Type: application/json' --data '{}' http://localhot:8080/api/publish/arepo/trusty
    ```

* remove package from an aptly repo

  * list packages named apackage with their keys in a repo (remove ?q=[..] to list all packages)

    ```shell
    curl http://localhost:8080/api/repos/arepo/packages?q=apackage
    ```

  * delete package from repo by key

    ```shell
    curl -X DELETE -H 'Content-Type: application/json' --data '{"PackageRefs": ["Pall apackage 0.1.0 ebcaf7a13cb11e2e"]}' http://localhost:8080/api/repos/arepo/packages
    ```

  * update published repo

    ```shell
    curl -X PUT -H 'Content-Type: application/json' --data '{}' http://localhost:8080/api/publish/arepo/trusty
    ```
* unpublish a repo

```shell
curl -X DELETE -H 'Content-Type: application/json' --data '{}' http://localhost:8080/api/publish/arepo/trusty
```

* show packages

```shell
curl -X GET http://localhost:8080/api/repos/packages
```

* list repos

```shell
curl -X GET http://localhost:8080/api/repos
```
